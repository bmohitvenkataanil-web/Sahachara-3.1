import math
import logging
from datetime import datetime
import httpx
from typing import List, Dict, Any, Optional
from app.services.intelligence.places_provider import OSMPlacesProvider

logger = logging.getLogger(__name__)

class JourneySupportService:
    def __init__(self):
        # Memory cache: route_id -> list of raw OSM element dicts
        self._poi_cache = {}
        self.places_provider = OSMPlacesProvider()

    def calculate_haversine_km(self, lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        R = 6371.0
        d_lat = math.radians(lat2 - lat1)
        d_lng = math.radians(lng2 - lng1)
        a = (math.sin(d_lat / 2) ** 2 +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lng / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    def check_is_ahead(self, current_pos: dict, poi_pos: dict, route_coords: list) -> bool:
        if len(route_coords) < 2:
            return True
        
        curr_idx = 0
        curr_min_dist = float('inf')
        poi_idx = 0
        poi_min_dist = float('inf')
        
        for i, pt in enumerate(route_coords):
            d_curr = self.calculate_haversine_km(current_pos['lat'], current_pos['lng'], pt['lat'], pt['lng'])
            if d_curr < curr_min_dist:
                curr_min_dist = d_curr
                curr_idx = i
                
            d_poi = self.calculate_haversine_km(poi_pos['lat'], poi_pos['lng'], pt['lat'], pt['lng'])
            if d_poi < poi_min_dist:
                poi_min_dist = d_poi
                poi_idx = i
                
        return poi_idx >= curr_idx

    def sample_route_points(self, coords: list, n: int) -> list:
        if len(coords) <= n:
            return coords
        points = []
        step = (len(coords) - 1) / (n - 1)
        for i in range(n):
            idx = round(i * step)
            points.append(coords[idx])
        return points

    async def get_journey_support(
        self,
        route_id: str,
        current_position: dict,
        route_geometry: list
    ) -> dict:
        is_cached = route_id in self._poi_cache
        raw_elements = []
        status = "live"
        source = "overpass"

        logger.info(f"[JourneySupport] Request received for lat={current_position['lat']}, lng={current_position['lng']}")

        if is_cached:
            raw_elements = self._poi_cache[route_id]
            status = "cached"
            source = "cache"
        else:
            # Query Overpass around current position and sampled route points
            sample_pts = [current_position]
            if len(route_geometry) > 0:
                sample_pts.extend(self.sample_route_points(route_geometry, 3))
            
            radius_meters = 4000  # 4km radius around corridor & current location
            query_parts = []
            for c in sample_pts:
                query_parts.append(f'node["amenity"~"hospital|police|fuel"](around:{radius_meters},{c["lat"]},{c["lng"]});')
                query_parts.append(f'way["amenity"~"hospital|police|fuel"](around:{radius_meters},{c["lat"]},{c["lng"]});')
                
            union_query = "\n".join(query_parts)
            overpass_query = f"""
            [out:json][timeout:8];
            (
              {union_query}
            );
            out center 40;
            """
            
            overpass_urls = [
                "https://overpass.openstreetmap.fr/api/interpreter",
                "https://z.overpass-api.de/api/interpreter",
                "https://overpass-api.de/api/interpreter",
                "https://lz4.overpass-api.de/api/interpreter",
                "https://overpass.kumi.systems/api/interpreter"
            ]
            headers = {
                "User-Agent": "SahachaaraNavigationApp/1.0 (contact: simplicitsports@gmail.com)"
            }
            
            success = False
            for overpass_url in overpass_urls:
                try:
                    async with httpx.AsyncClient() as client:
                        resp = await client.post(overpass_url, data={"data": overpass_query}, headers=headers, timeout=3.0)
                        if resp.status_code == 200:
                            data = resp.json()
                            if isinstance(data, dict) and "elements" in data:
                                raw_elements = data.get("elements", [])
                                if raw_elements:
                                    self._poi_cache[route_id] = raw_elements
                                    status = "live"
                                    source = "overpass"
                                    success = True
                                    logger.info(f"[JourneySupport] Overpass query succeeded, found {len(raw_elements)} elements")
                                    break
                except Exception as e:
                    logger.warning(f"[JourneySupport] Overpass query attempt failed on {overpass_url}: {e}")

        # Fallback to PlacesProvider if Overpass returns no elements
        if not raw_elements:
            logger.info("[JourneySupport] Overpass returned 0 elements, querying OSMPlacesProvider fallback...")
            lat = current_position.get("lat", 17.3850)
            lng = current_position.get("lng", 78.4867)
            hospitals = await self.places_provider.search_nearby(lat, lng, "hospital", radius_km=8.0, limit=3)
            police = await self.places_provider.search_nearby(lat, lng, "police", radius_km=8.0, limit=3)
            fuel = await self.places_provider.search_nearby(lat, lng, "fuel", radius_km=8.0, limit=3)

            for h in hospitals:
                raw_elements.append({
                    "id": f"fallback-h-{h.lat}",
                    "lat": h.lat,
                    "lon": h.lon,
                    "tags": {"amenity": "hospital", "name": h.name}
                })
            for p in police:
                raw_elements.append({
                    "id": f"fallback-p-{p.lat}",
                    "lat": p.lat,
                    "lon": p.lon,
                    "tags": {"amenity": "police", "name": p.name}
                })
            for f in fuel:
                raw_elements.append({
                    "id": f"fallback-f-{f.lat}",
                    "lat": f.lat,
                    "lon": f.lon,
                    "tags": {"amenity": "fuel", "name": f.name}
                })
            status = "live"
            source = "places_provider"

        # Process and construct SupportPOI structures
        pois = []
        for el in raw_elements:
            tags = el.get("tags", {})
            raw_amenity = tags.get("amenity", "")
            category = None
            if raw_amenity == "hospital":
                category = "hospital"
            elif raw_amenity == "police":
                category = "police"
            elif raw_amenity == "fuel":
                category = "fuel"

            if not category:
                continue

            name = tags.get("name") or tags.get("name:en") or f"Nearby {category.capitalize()}"
            lat = el.get("lat") or el.get("center", {}).get("lat")
            lon = el.get("lon") or el.get("center", {}).get("lon")
            if not lat or not lon:
                continue

            dist_km = self.calculate_haversine_km(current_position["lat"], current_position["lng"], lat, lon)
            is_ahead = self.check_is_ahead(current_position, {"lat": lat, "lng": lon}, route_geometry)

            formatted_dist = f"{dist_km:.1f} km ahead" if is_ahead else f"{dist_km:.1f} km"

            pois.append({
                "id": f"osm-{el.get('id')}",
                "name": name,
                "category": category,
                "latitude": lat,
                "longitude": lon,
                "distanceKm": dist_km,
                "routeSegment": 0,
                "source": source,
                "cachedAt": datetime.utcnow().isoformat() + "Z",
                "isAhead": is_ahead,
                "formattedDistance": formatted_dist
            })

        pois.sort(key=lambda x: x["distanceKm"])

        hospitals = [p for p in pois if p["category"] == "hospital"]
        police_stations = [p for p in pois if p["category"] == "police"]
        fuel_stations = [p for p in pois if p["category"] == "fuel"]

        return {
            "status": status,
            "source": source,
            "data": {
                "routeId": route_id,
                "cachedAt": datetime.utcnow().isoformat() + "Z",
                "isOfflineMode": False,
                "pois": pois,
                "hospitals": hospitals,
                "policeStations": police_stations,
                "fuelStations": fuel_stations
            }
        }

journey_support_service = JourneySupportService()
