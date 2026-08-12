import math
import logging
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

from app.models.observation import RoadObservation
from app.services.journey_support import journey_support_service
from app.services.intelligence.weather_provider import OpenMeteoWeatherProvider

logger = logging.getLogger(__name__)

class MockObservation:
    def __init__(self, latitude: float, longitude: float, category: str, severity: int, timestamp: datetime):
        self.latitude = latitude
        self.longitude = longitude
        self.category = category
        self.severity = severity
        self.timestamp = timestamp

def map_incident_category(category: str) -> str:
    c = category.lower().strip() if category else "other"
    if "lighting" in c or "light" in c:
        return "lighting"
    elif "connectivity" in c or "network" in c:
        return "connectivity"
    elif c in ["stalking", "harassment", "eve_teasing", "sexual_assault", "molestation", "kidnapping", "trafficking", "suspicious_activity", "isolated", "unsafe_area", "unsafe_road", "assault", "robbery", "kidnapping attempt"]:
        return "isolated"
    return "other"

class SafetyService:
    def __init__(self):
        self.weather_provider = OpenMeteoWeatherProvider()

    def calculate_haversine_km(self, lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        R = 6371.0
        d_lat = math.radians(lat2 - lat1)
        d_lng = math.radians(lng2 - lng1)
        a = (math.sin(d_lat / 2) ** 2 +
             math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lng / 2) ** 2)
        c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
        return R * c

    def segment_route(self, route_coords: list, target_segment_len_km: float = 0.8) -> list:
        segments = []
        if len(route_coords) < 2:
            return []
        
        current_segment_coords = [route_coords[0]]
        current_len = 0.0
        segment_idx = 0
        
        for i in range(1, len(route_coords)):
            p1 = route_coords[i - 1]
            p2 = route_coords[i]
            dist = self.calculate_haversine_km(p1['lat'], p1['lng'], p2['lat'], p2['lng'])
            current_len += dist
            current_segment_coords.append(p2)
            
            if current_len >= target_segment_len_km or i == len(route_coords) - 1:
                segments.append({
                    "segment_id": f"seg-{segment_idx}",
                    "geometry": current_segment_coords,
                    "start_coordinate": current_segment_coords[0],
                    "end_coordinate": current_segment_coords[-1],
                    "length_km": current_len
                })
                current_segment_coords = [p2]
                current_len = 0.0
                segment_idx += 1
                
        return segments

    async def get_route_safety_confidence(
        self,
        route_id: str,
        current_position: dict,
        route_geometry: list,
        db: Session
    ) -> dict:
        logger.info(f"[SafetyService] Calculating safety confidence for route {route_id}")
        
        # 1. Fetch weather at user current position (homogeneous for route context)
        weather_data = None
        try:
            weather_data = await self.weather_provider.get_weather(current_position["lat"], current_position["lng"])
        except Exception as we:
            logger.warning(f"[SafetyService] Weather fetch failed: {we}")

        # 2. Fetch Journey Support POIs (using server cache or Overpass)
        support_res = await journey_support_service.get_journey_support(route_id, current_position, route_geometry)
        support_data = support_res.get("data") or {}
        
        hospitals = support_data.get("hospitals", [])
        police_stations = support_data.get("policeStations", [])
        fuel_stations = support_data.get("fuelStations", [])

        # 3. Query all active crowdsourced reports from database
        all_observations = db.query(RoadObservation).filter(RoadObservation.active == True).all()

        # Fetch active incidents from Firestore
        firestore_incidents = []
        try:
            import sys
            import os
            root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
            if root_dir not in sys.path:
                sys.path.append(root_dir)
            from firebase.firestore_client import firestore_client
            
            # Fetch incidents from Firestore for Hyderabad
            # Catch errors to not fail route generation if Firestore is unavailable
            firestore_incidents = await firestore_client.get_incidents_by_city(city="Hyderabad", days=30, limit=200)
            
            # Fetch demo/historical incidents for Gandipet
            try:
                demo_incidents = await firestore_client.get_demo_incidents()
                firestore_incidents.extend(demo_incidents)
            except Exception as de:
                logger.warning(f"[SafetyService] Failed to fetch demo incidents: {de}")
                
            logger.info(f"[SafetyService] Fetched {len(firestore_incidents)} incidents from Firestore (incl. demo)")
        except Exception as fe:
            logger.warning(f"[SafetyService] Firestore incident fetch failed or skipped: {fe}")

        # Convert firestore incidents to MockObservation objects
        mock_obs_list = []
        for inc in firestore_incidents:
            lat = inc.get("latitude")
            lon = inc.get("longitude")
            if lat is not None and lon is not None:
                category = inc.get("category")
                mapped_cat = map_incident_category(category)
                
                sev = inc.get("severity", 5)
                scaled_sev = max(1, min(5, math.ceil(sev / 2.0)))
                
                reported_at_val = inc.get("reportedAt")
                reported_dt = None
                if isinstance(reported_at_val, datetime):
                    reported_dt = reported_at_val
                elif isinstance(reported_at_val, str):
                    try:
                        reported_dt = datetime.fromisoformat(reported_at_val.replace("Z", "+00:00"))
                    except Exception:
                        pass
                if not reported_dt:
                    reported_dt = datetime.now(timezone.utc)
                    
                mock_obs_list.append(MockObservation(
                    latitude=lat,
                    longitude=lon,
                    category=mapped_cat,
                    severity=scaled_sev,
                    timestamp=reported_dt
                ))
        
        # Merge observations
        combined_observations = list(all_observations) + mock_obs_list

        # 4. Segment the route geometry
        segments = self.segment_route(route_geometry, target_segment_len_km=0.8)
        if not segments:
            # If no segments, return fallback default
            return {
                "routeId": route_id,
                "overallConfidence": "INSUFFICIENT DATA",
                "overallScore": 0,
                "reasons": ["• Limited observations available", "• Connectivity information unavailable"],
                "segments": []
            }

        scored_segments = []
        overall_actual_sum = 0.0
        overall_max_sum = 0.0

        for seg in segments:
            # Determine center coordinate of the segment
            geom = seg["geometry"]
            mid_idx = len(geom) // 2
            center_coord = geom[mid_idx]

            # ─── A. Support infrastructure score (max 35) ───
            has_hosp = any(self.calculate_haversine_km(center_coord["lat"], center_coord["lng"], h["latitude"], h["longitude"]) <= 2.5 for h in hospitals)
            has_police = any(self.calculate_haversine_km(center_coord["lat"], center_coord["lng"], p["latitude"], p["longitude"]) <= 2.5 for p in police_stations)
            has_fuel = any(self.calculate_haversine_km(center_coord["lat"], center_coord["lng"], f["latitude"], f["longitude"]) <= 2.5 for f in fuel_stations)

            support_score = 0.0
            if has_hosp:
                support_score += 15.0
            if has_police:
                support_score += 10.0
            if has_fuel:
                support_score += 10.0

            # Find observations near this segment (within 500 meters of any coordinate in segment)
            seg_observations = []
            for obs in combined_observations:
                is_near = False
                for pt in geom:
                    if self.calculate_haversine_km(pt["lat"], pt["lng"], obs.latitude, obs.longitude) <= 0.5:
                        is_near = True
                        break
                if is_near:
                    seg_observations.append(obs)

            # ─── B. Connectivity score (max 25) ───
            connectivity_score = 25.0
            conn_reports = [o for o in seg_observations if o.category == "connectivity"]
            for r in conn_reports:
                age_hours = (datetime.now(timezone.utc) - r.timestamp.replace(tzinfo=timezone.utc)).total_seconds() / 3600.0
                decay = max(0.0, 1.0 - (age_hours / 24.0))
                connectivity_score -= (r.severity * 5.0) * decay
            connectivity_score = max(0.0, connectivity_score)

            # ─── C. Environment score (max 25) ───
            environment_score = 25.0
            env_reports = [o for o in seg_observations if o.category == "isolated"]
            for r in env_reports:
                age_hours = (datetime.now(timezone.utc) - r.timestamp.replace(tzinfo=timezone.utc)).total_seconds() / 3600.0
                decay = max(0.0, 1.0 - (age_hours / 24.0))
                environment_score -= (r.severity * 5.0) * decay
            environment_score = max(0.0, environment_score)

            # ─── D. Weather score (max 20) ───
            has_weather = weather_data is not None
            weather_score = 20.0
            if has_weather:
                precip = weather_data.precipitation_mm
                cond = weather_data.condition.lower()
                if precip > 2.0 or any(w in cond for w in ["rain", "storm", "snow", "fog"]):
                    weather_score = 10.0

            # ─── E. Crowdsourced observations score (max 20) ───
            crowd_score = 20.0
            hazard_reports = [o for o in seg_observations if o.category not in ["connectivity", "isolated"]]
            for r in hazard_reports:
                age_hours = (datetime.now(timezone.utc) - r.timestamp.replace(tzinfo=timezone.utc)).total_seconds() / 3600.0
                decay = max(0.0, 1.0 - (age_hours / 24.0))
                crowd_score -= (r.severity * 4.0) * decay
            crowd_score = max(0.0, crowd_score)

            # ─── Summation & Normalization ───
            seg_actual = support_score + connectivity_score + environment_score + crowd_score
            seg_max = 35.0 + 25.0 + 25.0 + 20.0
            
            if has_weather:
                seg_actual += weather_score
                seg_max += 20.0

            seg_pct = (seg_actual / seg_max) * 100.0

            if seg_pct >= 80.0:
                conf = "HIGH"
            elif seg_pct >= 50.0:
                conf = "MODERATE"
            else:
                conf = "LOW"

            # Explainable reasons
            reasons = []
            if support_score >= 25.0:
                reasons.append("✓ Good emergency support availability")
                reasons.append("✓ Multiple support facilities along route")
            else:
                reasons.append("⚠ Limited nearby emergency support")

            if has_weather:
                if weather_score == 20.0:
                    reasons.append("✓ Current weather conditions favorable")
                else:
                    reasons.append("⚠ Favorable weather conditions not present (Rain/Heavy)")
            else:
                reasons.append("• Weather information unavailable")

            if crowd_score >= 18.0:
                reasons.append("✓ No recent reported hazards")
            else:
                reasons.append("⚠ Recent road-condition reports")

            if connectivity_score >= 20.0:
                reasons.append("✓ Good road connectivity")
            else:
                reasons.append("⚠ Reports of low network/connectivity")

            scored_segments.append({
                "segment_id": seg["segment_id"],
                "geometry": seg["geometry"],
                "start_coordinate": seg["start_coordinate"],
                "end_coordinate": seg["end_coordinate"],
                "support_score": round(support_score, 1),
                "connectivity_score": round(connectivity_score, 1),
                "environment_score": round(environment_score, 1),
                "current_condition_score": round(weather_score, 1) if has_weather else None,
                "crowd_observation_score": round(crowd_score, 1),
                "safety_confidence": conf,
                "reasons": reasons
            })

            overall_actual_sum += seg_actual
            overall_max_sum += seg_max

        # Overall average score
        overall_pct = (overall_actual_sum / overall_max_sum) * 100.0 if overall_max_sum > 0 else 0.0

        if len(hospitals) == 0 and len(police_stations) == 0 and not has_weather:
            overall_conf = "INSUFFICIENT DATA"
        elif overall_pct >= 80.0:
            overall_conf = "HIGH"
        elif overall_pct >= 50.0:
            overall_conf = "MODERATE"
        else:
            overall_conf = "LOW"

        # Overall explanation reasons
        overall_reasons = []
        if overall_conf == "INSUFFICIENT DATA":
            overall_reasons = [
                "• Limited observations available",
                "• Connectivity/weather information unavailable"
            ]
        else:
            avg_support = sum(s["support_score"] for s in scored_segments) / len(scored_segments)
            avg_crowd = sum(s["crowd_observation_score"] for s in scored_segments) / len(scored_segments)
            avg_conn = sum(s["connectivity_score"] for s in scored_segments) / len(scored_segments)

            if avg_support >= 25.0:
                overall_reasons.append("✓ Good emergency support availability")
            else:
                overall_reasons.append("⚠ Limited nearby emergency support")

            if has_weather:
                avg_weather = sum(s["current_condition_score"] for s in scored_segments if s["current_condition_score"] is not None) / len(scored_segments)
                if avg_weather >= 18.0:
                    overall_reasons.append("✓ Current weather conditions favorable")
                else:
                    overall_reasons.append("⚠ Favorable weather conditions not present (Rain/Heavy)")
            else:
                overall_reasons.append("• Weather information unavailable")

            if avg_crowd >= 18.0:
                overall_reasons.append("✓ No recent reported hazards")
            else:
                overall_reasons.append("⚠ Recent road-condition reports")

            if avg_conn >= 20.0:
                overall_reasons.append("✓ Good road connectivity")
            else:
                overall_reasons.append("⚠ Reports of low network/connectivity")

        # Check if Gandipet demo dataset warning should be applied
        gandipet_demo_res = self._calculate_gandipet_demo(route_geometry, firestore_incidents)
        
        if gandipet_demo_res:
            # A route around Gandipet receives a non-zero historical safety penalty
            penalty_pct = 5.0
            if gandipet_demo_res["riskLevel"] == "HIGH":
                penalty_pct = 15.0
            elif gandipet_demo_res["riskLevel"] == "ELEVATED":
                penalty_pct = 10.0
            elif gandipet_demo_res["riskLevel"] == "MODERATE":
                penalty_pct = 5.0
            else:
                penalty_pct = 2.0
                
            overall_pct = max(5.0, overall_pct - penalty_pct)
            
            # Recalculate confidence label based on new score
            if overall_pct >= 80.0:
                overall_conf = "HIGH"
            elif overall_pct >= 50.0:
                overall_conf = "MODERATE"
            else:
                overall_conf = "LOW"
                
            # Add warning to overall reasons
            overall_reasons.append("⚠ Historical safety signals detected near Gandipet Corridor")

        return {
            "routeId": route_id,
            "overallConfidence": overall_conf,
            "overallScore": round(overall_pct, 1),
            "reasons": overall_reasons,
            "segments": scored_segments,
            "gandipet_demo": gandipet_demo_res
        }

    def _calculate_gandipet_demo(self, route_geometry: list, firestore_incidents: list) -> Optional[dict]:
        gandipet_lat, gandipet_lon = 17.3971, 78.3283
        passes_gandipet = False
        for pt in route_geometry:
            lat = pt.get("lat") or pt.get("latitude")
            lng = pt.get("lng") or pt.get("longitude")
            if lat is not None and lng is not None:
                if self.calculate_haversine_km(lat, lng, gandipet_lat, gandipet_lon) <= 1.5:
                    passes_gandipet = True
                    break
        
        if not passes_gandipet:
            return None
            
        demo_items = [inc for inc in firestore_incidents if inc.get("isDemoData") is True]
        if not demo_items:
            return None
            
        # Determine current hour in IST
        from datetime import datetime, timezone, timedelta
        ist = timezone(timedelta(hours=5, minutes=30))
        current_time = datetime.now(ist)
        current_hour = current_time.hour
        
        # Suggested model:
        # 08:00-17:00: lower historical incident pressure
        # 17:00-19:00: moderate
        # 19:00-22:00: elevated
        # 22:00-05:00: high historical concern
        # 05:00-08:00: moderate
        
        if 8 <= current_hour < 17:
            time_window = "08:00 - 17:00"
            risk_level = "LOW"
            warning_message = "Lower historical incident pressure detected for this time window. This does not guarantee safety."
            current_cat = "day"
        elif (5 <= current_hour < 8) or (17 <= current_hour < 19):
            time_window = "05:00 - 08:00" if current_hour < 8 else "17:00 - 19:00"
            risk_level = "MODERATE"
            warning_message = "Moderate historical safety concern. Historical incidents and community signals detected in this area."
            current_cat = "transition"
        elif 19 <= current_hour < 22:
            time_window = "19:00 - 22:00"
            risk_level = "ELEVATED"
            warning_message = "Historical safety signals are elevated for this time window. Sahachaara found multiple historical incidents and environmental/community signals in or near this corridor. Travelling alone at this time may warrant additional caution."
            current_cat = "evening"
        else: # 22 <= current_hour or current_hour < 5
            time_window = "22:00 - 05:00"
            risk_level = "HIGH"
            warning_message = "High historical safety concern. Multiple high-severity crimes and environmental warnings are documented in this area during late night hours. Travelling alone is not advised; ensure you are in well-lit areas or accompanied."
            current_cat = "night"

        def get_event_time_category(time_str: str) -> str:
            if not time_str:
                return "unknown"
            t = time_str.lower().strip()
            if t == "unknown":
                return "unknown"
            if "night" in t or "evening/night" in t or "22:" in t or "02:" in t or "01:" in t:
                return "night" if ("02:" in t or "01:" in t or "night" in t) else "evening"
            if "19:" in t or "20:" in t or "21:" in t or "evening" in t:
                return "evening"
            if "11:" in t or "morning" in t or "afternoon" in t or "day" in t:
                return "day"
            if "17:" in t or "18:" in t or "05:" in t or "06:" in t or "07:" in t or "transition" in t:
                return "transition"
            return "unknown"

        def get_temporal_multiplier(curr_cat: str, ev_cat: str) -> float:
            if ev_cat == "unknown":
                return 0.8
            if curr_cat == ev_cat:
                return 1.0
            
            adj = {
                "day": ["transition"],
                "transition": ["day", "evening"],
                "evening": ["transition", "night"],
                "night": ["evening"]
            }
            if ev_cat in adj.get(curr_cat, []):
                return 0.7
            return 0.4

        evidence_list = []
        total_penalty = 0.0
        
        for item in demo_items:
            # Parse reported date
            reported_at_val = item.get("reportedAt")
            reported_dt = None
            if isinstance(reported_at_val, datetime):
                reported_dt = reported_at_val
            elif isinstance(reported_at_val, str):
                try:
                    reported_dt = datetime.fromisoformat(reported_at_val.replace("Z", "+00:00"))
                except Exception:
                    pass
            if not reported_dt:
                date_val = item.get("date")
                if date_val:
                    try:
                        reported_dt = datetime.strptime(date_val, "%Y-%m-%d")
                    except Exception:
                        pass
            if not reported_dt:
                reported_dt = datetime.now(timezone.utc)
                
            years_since_event = (datetime.now(timezone.utc) - reported_dt.replace(tzinfo=timezone.utc)).total_seconds() / (365.25 * 24 * 3600)
            recency_weight = max(0.25, math.exp(-years_since_event / 5.0))
            
            # Evidence multiplier
            source_type = item.get("sourceType", "news_report")
            if source_type == "police_attributed_news_report":
                evidence_multiplier = 1.0
            elif source_type == "news_report":
                evidence_multiplier = 0.9
            elif source_type == "public_forum":
                evidence_multiplier = 0.25
            elif source_type == "public_review":
                evidence_multiplier = 0.15
            else:
                evidence_multiplier = 0.5
                
            # Temporal proximity
            event_cat = get_event_time_category(item.get("time"))
            temporal_multiplier = get_temporal_multiplier(current_cat, event_cat)
            
            # Severity
            severity = item.get("severity", 3)
            confidence = item.get("confidenceScore", 0.5)
            
            item_penalty = severity * confidence * recency_weight * evidence_multiplier * temporal_multiplier
            total_penalty += item_penalty
            
            # Add to evidence (PII excluded: no victim names or identities)
            evidence_list.append({
                "category": item.get("category", "incident"),
                "date": item.get("date", "Unknown Date"),
                "time": item.get("time", "UNKNOWN"),
                "sourceType": source_type,
                "confidence": confidence,
                "location": item.get("locationName", "Gandipet"),
                "description": item.get("summary") or item.get("description", "")
            })
            
        gandipet_confidence_score = max(5, min(100, int(round(100 - total_penalty * 3.5))))
        
        return {
            "isActive": True,
            "safetyConfidence": gandipet_confidence_score,
            "timeWindow": time_window,
            "riskLevel": risk_level,
            "warningMessage": warning_message,
            "evidence": evidence_list,
            "disclaimer": "DEMO DATASET — Historical public reports and community signals are being used to demonstrate Sahachaara's safety-intelligence pipeline. This dataset is not a live crime map, does not represent all incidents, and cannot guarantee that any location is safe or unsafe. Always use current official advisories and emergency services for real-world decisions."
        }

safety_service = SafetyService()
