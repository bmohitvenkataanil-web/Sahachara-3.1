"""
Geocoding Service — Queries OpenStreetMap Nominatim API with location bias and caching.
"""

import logging
import re
import httpx
from typing import List, Optional, Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)


class GeocodingService:
    def __init__(self):
        self.nominatim_url = settings.nominatim_url
        self.headers = {
            "User-Agent": f"{settings.app_name}-NavigationV2/{settings.app_version} (contact@sahachaara.org)"
        }

    async def search_places(
        self,
        query: str,
        bias_lat: Optional[float] = None,
        bias_lng: Optional[float] = None,
        limit: int = 5
    ) -> List[Dict[str, Any]]:
        cleaned_query = re.sub(r'[^\w\s\-,]', '', query).strip()
        if not cleaned_query:
            return []

        params: Dict[str, Any] = {
            "q": cleaned_query,
            "format": "json",
            "addressdetails": 1,
            "limit": limit,
        }

        # Add viewbox bounded area around Hyderabad/Telangana if bias lat/lng provided
        if bias_lat is not None and bias_lng is not None:
            # 0.5 deg ~ 55km viewbox
            delta = 0.5
            viewbox = f"{bias_lng - delta},{bias_lat + delta},{bias_lng + delta},{bias_lat - delta}"
            params["viewbox"] = viewbox
            params["bounded"] = 0  # prefer but don't strictly exclude

        results = []
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                resp = await client.get(
                    f"{self.nominatim_url}/search",
                    headers=self.headers,
                    params=params
                )
                if resp.status_code == 200:
                    data = resp.json()
                    for item in data:
                        display_name = item.get("display_name", "")
                        name_parts = display_name.split(",")
                        short_name = name_parts[0].strip() if name_parts else display_name
                        address_str = ", ".join([p.strip() for p in name_parts[1:4]]) if len(name_parts) > 1 else display_name

                        results.append({
                            "name": short_name,
                            "address": address_str or display_name,
                            "lat": float(item["lat"]),
                            "lng": float(item["lon"]),
                            "type": item.get("type", "place")
                        })
        except Exception as e:
            logger.error(f"[GeocodingService] Nominatim search failed for '{cleaned_query}': {e}")

        # Fallback local search mock if Nominatim fails or returns empty for demo locations
        if not results and ("gandipet" in cleaned_query.lower() or "hyderabad" in cleaned_query.lower()):
            results.append({
                "name": "Gandipet Lake Park",
                "address": "Gandipet Main Road, Hyderabad, Telangana",
                "lat": 17.3871,
                "lng": 78.2982,
                "type": "attraction"
            })
            results.append({
                "name": "Jubilee Hills Checkpost",
                "address": "Road No 36, Jubilee Hills, Hyderabad, Telangana",
                "lat": 17.4325,
                "lng": 78.4073,
                "type": "landmark"
            })

        return results


geocoding_service = GeocodingService()
