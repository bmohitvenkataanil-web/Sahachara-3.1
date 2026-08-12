from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from sqlalchemy.orm import Session
import re
import math
import logging
import httpx
from datetime import datetime, timezone

from app.core.database import get_db
from app.models.observation import RoadObservation
from app.models.incident import Incident
from app.models.processing_log import ProcessingLog
from app.models.alert import HighPriorityAlert
from app.services.safety_service import safety_service
from app.schemas.safety import IncidentCreate, DuplicateCheckRequest, PipelineLogCreate

logger = logging.getLogger(__name__)


router = APIRouter()

# ─── Pydantic Validation Models ────────────────────────────────────────────────
class LatLngModel(BaseModel):
    lat: float
    lng: float

class CreateReportRequest(BaseModel):
    latitude: float
    longitude: float
    category: str = Field(..., description="lighting, damage, flooding, accident, blocked, connectivity, isolated, other")
    severity: int = Field(..., ge=1, le=5)
    description: Optional[str] = None

class SafetyConfidenceRequest(BaseModel):
    routeId: str
    currentPosition: LatLngModel
    routeGeometry: List[LatLngModel]

# ─── Endpoints ──────────────────────────────────────────────────────────────────
@router.post("/reports", summary="Submit a crowdsourced road condition report")
async def create_report(payload: CreateReportRequest, db: Session = Depends(get_db)):
    # 1. Start SQL transaction
    report = RoadObservation(
        latitude=payload.latitude,
        longitude=payload.longitude,
        category=payload.category,
        severity=payload.severity,
        description=payload.description
    )
    db.add(report)
    
    # Flush to get the ID for tracking
    try:
        db.flush()
    except Exception as e:
        db.rollback()
        logger.error(f"Failed to flush report to PostgreSQL: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save report: {e}")

    # 2. Save to Firestore
    firestore_report_id = None
    try:
        import sys
        import os
        root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
        if root_dir not in sys.path:
            sys.path.append(root_dir)
        from firebase.firestore_client import firestore_client, encode_geohash, PRECISION
        
        report_payload = {
            "latitude": payload.latitude,
            "longitude": payload.longitude,
            "category": payload.category,
            "severity": payload.severity,
            "description": payload.description,
            "title": f"Report: {payload.category}",
            "source": "user",
            "sourceType": "user_report",
            "reportedAt": datetime.now(timezone.utc),
        }
        firestore_report_id = await firestore_client.submit_user_report(report_payload)
        
        # 3. Auto-approve report to Firestore incident
        scaled_severity = min(10, max(1, payload.severity * 2))
        incident_geohash = encode_geohash(payload.latitude, payload.longitude, PRECISION["incident"])
        
        incident_payload = {
            "title": f"Reported: {payload.category}",
            "summary": payload.description or f"User reported {payload.category} at location",
            "description": payload.description or "",
            "category": payload.category,
            "severity": scaled_severity,
            "confidenceScore": 1.0,
            "verified": False,
            "source": "user",
            "sourceURL": f"https://sahachaara.org/reports/{firestore_report_id}" if firestore_report_id else "",
            "sourceType": "user_report",
            "latitude": payload.latitude,
            "longitude": payload.longitude,
            "geohash": incident_geohash,
            "locationName": f"Reported Location ({round(payload.latitude, 4)}, {round(payload.longitude, 4)})",
            "city": "Hyderabad",
            "state": "Telangana",
            "country": "IN",
            "reportedAt": datetime.now(timezone.utc),
            "tags": [payload.category, "user_report"]
        }
        
        firestore_incident_id = await firestore_client.create_incident(incident_payload)
        
        # 4. Synchronously run updates
        await firestore_client.update_safety_zone(incident_payload)
        await firestore_client.update_nearby_road_scores(incident_payload)
        
        logger.info(f"Firestore pipeline run successful: report {firestore_report_id} -> incident {firestore_incident_id}")
    except Exception as fe:
        db.rollback()
        logger.error(f"Firestore pipeline failed: {fe}")
        raise HTTPException(status_code=500, detail=f"Firestore pipeline failed: {fe}")

    # 5. Commit SQL transaction now that Firestore writes succeeded
    try:
        db.commit()
        db.refresh(report)
    except Exception as e:
        logger.error(f"Failed to commit report to PostgreSQL: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to save report: {e}")

    return {
        "status": "success",
        "report": {
            "id": report.id,
            "firestore_id": firestore_report_id,
            "latitude": report.latitude,
            "longitude": report.longitude,
            "category": report.category,
            "severity": report.severity,
            "description": report.description,
            "timestamp": report.timestamp.isoformat() + "Z" if report.timestamp else None
        }
    }

@router.post("/confidence", summary="Calculate route safety confidence segments and score")
async def get_safety_confidence(payload: SafetyConfidenceRequest, db: Session = Depends(get_db)):
    current_pos = {"lat": payload.currentPosition.lat, "lng": payload.currentPosition.lng}
    geom = [{"lat": pt.lat, "lng": pt.lng} for pt in payload.routeGeometry]
    
    result = await safety_service.get_route_safety_confidence(
        route_id=payload.routeId,
        current_position=current_pos,
        route_geometry=geom,
        db=db
    )
    return result


from datetime import timedelta

async def geocode_nominatim(location: str) -> tuple[Optional[float], Optional[float]]:
    if not location:
        return None, None
    
    # Clean location text
    cleaned_loc = re.sub(r'[^\w\s\-,]', '', location).strip()
    if not cleaned_loc:
        return None, None
        
    query = f"{cleaned_loc}, Hyderabad, Telangana, India"
    url = "https://nominatim.openstreetmap.org/search"
    headers = {
        "User-Agent": "Sahachaara-Safety-Intelligence-MVP/0.1.0 (contact@sahachaara.org)"
    }
    params = {
        "q": query,
        "format": "json",
        "limit": 1
    }
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(url, headers=headers, params=params)
            if resp.status_code == 200:
                data = resp.json()
                if data and len(data) > 0:
                    lat = float(data[0]["lat"])
                    lon = float(data[0]["lon"])
                    return lat, lon
    except Exception as e:
        logger.error(f"Nominatim geocoding failed for query '{query}': {e}")
    
    return None, None


def check_duplicate_internal(
    source_url: Optional[str],
    headline: str,
    incident_type: str,
    incident_date: Optional[str],
    lat: Optional[float],
    lon: Optional[float],
    db: Session
) -> Optional[dict]:
    # 1. Check exact URL match
    if source_url:
        existing = db.query(Incident).filter(Incident.source_url == source_url).first()
        if existing:
            return {"status": "skipped", "reason": "duplicate_url", "id": existing.id}

    # 2. Check normalized headline match (alphanumeric characters, lowercase)
    def normalize_text(text: str) -> str:
        if not text:
            return ""
        return re.sub(r'[^a-zA-Z0-9]', '', text).lower()

    norm_new_headline = normalize_text(headline)
    if norm_new_headline:
        # Check active Hyderabad incidents
        active_incidents = db.query(Incident).filter(Incident.active == True, Incident.city == "Hyderabad").all()
        for inc in active_incidents:
            if normalize_text(inc.headline) == norm_new_headline:
                return {"status": "skipped", "reason": "duplicate_headline", "id": inc.id}

            # 3. Check spatiotemporal overlap (same type, within 300 meters, same date)
            if inc.incident_type == incident_type and inc.incident_date == incident_date:
                if inc.latitude is not None and inc.longitude is not None and lat is not None and lon is not None:
                    dist = safety_service.calculate_haversine_km(inc.latitude, inc.longitude, lat, lon)
                    if dist <= 0.3:  # 300 meters
                        return {"status": "skipped", "reason": "duplicate_spatiotemporal", "id": inc.id}
                        
    return None


def map_incident_type_to_observation_category(incident_type: str) -> str:
    it = incident_type.lower()
    if "lighting" in it or "light" in it:
        return "lighting"
    elif "connectivity" in it or "network" in it:
        return "connectivity"
    elif it in ["stalking", "harassment", "eve_teasing", "sexual_assault", "molestation", "kidnapping", "trafficking", "suspicious_activity", "isolated", "unsafe_area", "unsafe_road"]:
        return "isolated"
    elif it in ["police_advisory", "other"]:
        return "other"
    return "isolated"


@router.post("/incidents/check-duplicate", summary="Check if an incident is a duplicate")
def check_duplicate(payload: DuplicateCheckRequest, db: Session = Depends(get_db)):
    dup = check_duplicate_internal(
        source_url=payload.url,
        headline=payload.headline,
        incident_type="other",
        incident_date=None,
        lat=None,
        lon=None,
        db=db
    )
    if dup:
        return dup
    return {"status": "unique"}


@router.post("/incidents", summary="Create a new Hyderabad safety incident")
async def create_incident(payload: IncidentCreate, db: Session = Depends(get_db)):
    # 1. Geocode location if latitude/longitude is null
    lat, lon = payload.latitude, payload.longitude
    location_uncertain = False
    
    if (lat is None or lon is None) and payload.location:
        lat, lon = await geocode_nominatim(payload.location)
        if lat is None or lon is None:
            location_uncertain = True

    # 2. Check duplicate URL or headline/spatiotemporal overlap
    dup_check = check_duplicate_internal(
        source_url=payload.source_url,
        headline=payload.headline,
        incident_type=payload.incident_type,
        incident_date=payload.incident_date,
        lat=lat,
        lon=lon,
        db=db
    )
    if dup_check:
        return dup_check

    # 3. Create Incident
    expires_at = None
    if payload.incident_date:
        try:
            pub_date = datetime.strptime(payload.incident_date, "%Y-%m-%d")
            expires_at = pub_date + timedelta(days=payload.expiry_days)
        except Exception:
            expires_at = datetime.utcnow() + timedelta(days=payload.expiry_days)
    else:
        expires_at = datetime.utcnow() + timedelta(days=payload.expiry_days)
        
    incident = Incident(
        headline=payload.headline,
        summary=payload.summary,
        incident_type=payload.incident_type,
        severity=payload.severity,
        confidence=payload.confidence,
        location=payload.location,
        landmark=payload.landmark,
        city=payload.city,
        state=payload.state,
        country=payload.country,
        latitude=lat,
        longitude=lon,
        incident_date=payload.incident_date,
        incident_time=payload.incident_time,
        source_name=payload.source_name,
        source_url=payload.source_url,
        published_at=payload.incident_date and datetime.strptime(payload.incident_date, "%Y-%m-%d") or datetime.utcnow(),
        expiry_days=payload.expiry_days,
        expires_at=expires_at,
        keywords=payload.keywords,
        tags=payload.tags,
        ai_processed=True,
        location_uncertain=location_uncertain,
        active=True
    )
    
    db.add(incident)
    db.flush()  # flush to get generated ID
    
    # 4. Double-write corresponding RoadObservation (if geocoded successfully)
    observation_id = None
    if lat is not None and lon is not None:
        obs_category = map_incident_type_to_observation_category(payload.incident_type)
        obs_severity = max(1, min(5, math.ceil(payload.severity / 2)))
        obs_desc = f"[{payload.incident_type.upper()}] {payload.headline}: {payload.summary or ''}"
        
        obs_time = datetime.utcnow()
        if payload.incident_date:
            try:
                obs_time = datetime.strptime(payload.incident_date, "%Y-%m-%d")
            except Exception:
                pass
                
        obs = RoadObservation(
            latitude=lat,
            longitude=lon,
            category=obs_category,
            severity=obs_severity,
            description=obs_desc[:255] if obs_desc else "",
            timestamp=obs_time,
            active=True
        )
        db.add(obs)
        db.flush()
        observation_id = obs.id

    # 5. Create High-Priority Alert if severity >= 9 and confidence >= 0.7
    alert_id = None
    if payload.severity >= 9 and payload.confidence >= 0.7:
        alert = HighPriorityAlert(
            incident_id=incident.id,
            headline=payload.headline,
            incident_type=payload.incident_type,
            severity=payload.severity,
            confidence=payload.confidence,
            location=payload.location,
            latitude=lat,
            longitude=lon,
            notified=False
        )
        db.add(alert)
        db.flush()
        alert_id = alert.id
        
    # Write to Firestore first
    firestore_incident_id = None
    try:
        import sys
        import os
        root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
        if root_dir not in sys.path:
            sys.path.append(root_dir)
        from firebase.firestore_client import firestore_client, encode_geohash, PRECISION
        
        # Map datetime or parse dates
        reported_at_dt = None
        if payload.incident_date:
            try:
                reported_at_dt = datetime.strptime(payload.incident_date, "%Y-%m-%d")
            except Exception:
                pass
        if not reported_at_dt:
            reported_at_dt = datetime.now(timezone.utc)
            
        incident_geohash = encode_geohash(lat, lon, PRECISION["incident"]) if (lat is not None and lon is not None) else ""
        
        firestore_incident_payload = {
            "title": payload.headline,
            "summary": payload.summary or "",
            "description": payload.summary or "",
            "category": map_incident_type_to_observation_category(payload.incident_type),
            "severity": payload.severity,
            "confidenceScore": payload.confidence,
            "verified": payload.confidence >= 0.8,
            "source": payload.source_name or "AI Ingestion",
            "sourceURL": payload.source_url or "",
            "sourceType": "news_article" if payload.source_name != "user" else "user_report",
            "latitude": lat,
            "longitude": lon,
            "geohash": incident_geohash,
            "locationName": payload.location or "Hyderabad",
            "city": payload.city or "Hyderabad",
            "state": payload.state or "Telangana",
            "country": "IN",
            "reportedAt": reported_at_dt,
            "tags": payload.tags or []
        }
        
        firestore_incident_id = await firestore_client.create_incident(firestore_incident_payload)
        
        # Trigger updates
        await firestore_client.update_safety_zone(firestore_incident_payload)
        await firestore_client.update_nearby_road_scores(firestore_incident_payload)
        
        logger.info(f"Double-wrote incident to Firestore as {firestore_incident_id}")
    except Exception as fe:
        db.rollback()
        logger.error(f"Failed to double-write incident to Firestore: {fe}")
        raise HTTPException(status_code=500, detail=f"Firestore write failed: {fe}")

    # Commit PostgreSQL now that Firestore succeeded
    try:
        db.commit()
        db.refresh(incident)
        return {
            "status": "success",
            "incident_id": incident.id,
            "firestore_incident_id": firestore_incident_id,
            "observation_id": observation_id,
            "alert_id": alert_id,
            "geocoded": lat is not None and lon is not None,
            "location_uncertain": location_uncertain,
            "latitude": lat,
            "longitude": lon
        }
    except Exception as e:
        logger.error(f"Failed to commit safety incident to PostgreSQL: {e}")
        raise HTTPException(status_code=500, detail=f"Database commit failed: {e}")


@router.post("/pipeline/log", summary="Log a safety pipeline execution run")
def create_pipeline_log(payload: PipelineLogCreate, db: Session = Depends(get_db)):
    try:
        run_log = ProcessingLog(
            started_at=payload.started_at,
            completed_at=payload.completed_at,
            articles_seen=payload.articles_seen,
            articles_processed=payload.articles_processed,
            articles_relevant=payload.articles_relevant,
            duplicates_skipped=payload.duplicates_skipped,
            geocoding_failures=payload.geocoding_failures,
            ai_failures=payload.ai_failures,
            database_failures=payload.database_failures,
            incidents_inserted=payload.incidents_inserted
        )
        db.add(run_log)
        db.commit()
        db.refresh(run_log)
        return {"status": "success", "log_id": run_log.id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to save pipeline log: {e}")


@router.get("/incidents", summary="Query safety incidents in the database")
def get_incidents(
    incident_type: Optional[str] = None,
    active_only: bool = True,
    db: Session = Depends(get_db)
):
    query = db.query(Incident)
    if active_only:
        query = query.filter(Incident.active == True)
    if incident_type:
        query = query.filter(Incident.incident_type == incident_type)
    return query.all()


@router.get("/health", summary="Get Firestore & Safety Diagnostics Health Status")
async def get_safety_health():
    """Runs diagnostics on Firestore initialization and returns status."""
    import os
    try:
        import sys
        root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../"))
        if root_dir not in sys.path:
            sys.path.append(root_dir)
        from firebase.firestore_client import firestore_client
        
        # Access the db property to trigger lazy initialization
        db_client = firestore_client.db
        
        # Test basic read connectivity
        doc_ref = db_client.collection("system_config").document("routing_weights")
        await doc_ref.get()
        
        return {
            "status": "healthy",
            "database": "Firestore",
            "project_id": db_client.project,
            "initialized": True,
            "error": None
        }
    except Exception as e:
        logger.error(f"Firestore health check failed: {e}")
        return {
            "status": "unhealthy",
            "database": "Firestore",
            "project_id": os.environ.get("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "sahachaara-trial"),
            "initialized": False,
            "error": str(e)
        }

