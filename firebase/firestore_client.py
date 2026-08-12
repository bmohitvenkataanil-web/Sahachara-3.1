"""
═══════════════════════════════════════════════════════════════════════════════
Sahachaara — Firestore Integration Client
Python helper for the FastAPI backend to read/write Firestore.
═══════════════════════════════════════════════════════════════════════════════

Usage:
    from firebase.firestore_client import firestore_client

    # Get nearby incidents
    incidents = await firestore_client.get_nearby_incidents(17.4325, 78.4073, radius_km=2.0)

    # Get zone safety score
    zone = await firestore_client.get_zone_safety_score(17.4325, 78.4073)

    # Submit a user report
    report = await firestore_client.submit_user_report({...})

Dependencies:
    pip install firebase-admin python-geohash
"""

import os
import math
import hashlib
import logging
from datetime import datetime, timezone, timedelta
from typing import Any, Dict, List, Optional, Tuple

import firebase_admin
from firebase_admin import credentials, firestore
from google.cloud.firestore_v1 import AsyncClient
from google.cloud.firestore_v1.base_query import FieldFilter
from google.cloud.firestore import async_transactional

logger = logging.getLogger(__name__)

# ─── Geohash Implementation ──────────────────────────────────────────────────
# Inline geohash encoder to avoid external dependency in production.
# Based on the standard geohash algorithm (http://geohash.org).

_BASE32 = "0123456789bcdefghjkmnpqrstuvwxyz"


def encode_geohash(latitude: float, longitude: float, precision: int = 9) -> str:
    """Encode latitude/longitude to a geohash string of given precision."""
    lat_range = [-90.0, 90.0]
    lon_range = [-180.0, 180.0]
    geohash = []
    bits = [16, 8, 4, 2, 1]
    bit = 0
    ch = 0
    even = True

    while len(geohash) < precision:
        if even:
            mid = (lon_range[0] + lon_range[1]) / 2
            if longitude >= mid:
                ch |= bits[bit]
                lon_range[0] = mid
            else:
                lon_range[1] = mid
        else:
            mid = (lat_range[0] + lat_range[1]) / 2
            if latitude >= mid:
                ch |= bits[bit]
                lat_range[0] = mid
            else:
                lat_range[1] = mid

        even = not even

        if bit < 4:
            bit += 1
        else:
            geohash.append(_BASE32[ch])
            bit = 0
            ch = 0

    return "".join(geohash)


def decode_geohash(geohash: str) -> Tuple[float, float]:
    """Decode a geohash string to (latitude, longitude)."""
    lat_range = [-90.0, 90.0]
    lon_range = [-180.0, 180.0]
    even = True

    for ch in geohash:
        idx = _BASE32.index(ch)
        for bit in [16, 8, 4, 2, 1]:
            if even:
                mid = (lon_range[0] + lon_range[1]) / 2
                if idx & bit:
                    lon_range[0] = mid
                else:
                    lon_range[1] = mid
            else:
                mid = (lat_range[0] + lat_range[1]) / 2
                if idx & bit:
                    lat_range[0] = mid
                else:
                    lat_range[1] = mid
            even = not even

    latitude = (lat_range[0] + lat_range[1]) / 2
    longitude = (lon_range[0] + lon_range[1]) / 2
    return latitude, longitude


def geohash_neighbors(geohash: str) -> List[str]:
    """
    Get the 8 neighboring geohash cells.
    Uses the approach of decoding → offsetting → re-encoding.
    """
    lat, lon = decode_geohash(geohash)
    precision = len(geohash)

    # Approximate cell dimensions based on precision
    # Precision 6: ~1.2km × 600m → lat_delta ≈ 0.0055, lon_delta ≈ 0.011
    lat_delta = 180.0 / (2 ** (precision * 5 // 2))
    lon_delta = 360.0 / (2 ** ((precision * 5 + 1) // 2))

    neighbors = []
    for dlat in [-lat_delta, 0, lat_delta]:
        for dlon in [-lon_delta, 0, lon_delta]:
            if dlat == 0 and dlon == 0:
                continue
            nlat = max(-90, min(90, lat + dlat))
            nlon = max(-180, min(180, lon + dlon))
            neighbors.append(encode_geohash(nlat, nlon, precision))

    return neighbors


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate the great-circle distance between two points in km."""
    R = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (
        math.sin(d_lat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(d_lon / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


# ─── Collection Names ────────────────────────────────────────────────────────
INCIDENTS = "incidents"
SAFETY_ZONES = "safety_zones"
ROAD_SCORES = "road_scores"
POLICE_UPDATES = "police_updates"
EMERGENCY_SERVICES = "emergency_services"
RSS_LOGS = "rss_logs"
AI_PROCESSED = "ai_processed"
USER_REPORTS = "user_reports"
ROUTE_HISTORY = "route_history"
ANALYTICS = "analytics"
SYSTEM_CONFIG = "system_config"

# ─── Geohash Precision Levels ────────────────────────────────────────────────
PRECISION = {
    "incident": 9,          # ~5m accuracy
    "zone": 6,              # ~1.2km × 600m grid
    "road_segment": 7,      # ~150m accuracy
    "nearby_search": 6,     # ~1.2km radius
    "heatmap": 5,           # ~5km resolution
    "notification": 6,      # ~1.2km notification radius
}


class FirestoreClient:
    """
    Async Firestore client for the Sahachaara FastAPI backend.

    Initialization:
        - Uses GOOGLE_APPLICATION_CREDENTIALS env var for service account auth
        - Falls back to default credentials (Cloud Run, GKE, etc.)
        - Supports Firestore emulator via FIRESTORE_EMULATOR_HOST env var
    """

    def __init__(self):
        self._db: Optional[AsyncClient] = None
        self._initialized = False

    def _initialize(self):
        """Lazy initialization of Firebase Admin SDK."""
        if self._initialized:
            return

        try:
            # Check if already initialized
            firebase_admin.get_app()
            logger.info("[FirestoreClient] Firebase Admin App already initialized")
        except ValueError:
            # Not initialized yet — initialize now
            service_account_json = os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON")
            cred_path = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS")

            try:
                if service_account_json:
                    import json
                    cred_info = json.loads(service_account_json)
                    cred = credentials.Certificate(cred_info)
                    firebase_admin.initialize_app(cred)
                    logger.info("[FirestoreClient] Initialized with service account JSON from environment")
                elif cred_path and os.path.exists(cred_path):
                    cred = credentials.Certificate(cred_path)
                    firebase_admin.initialize_app(cred)
                    logger.info(f"[FirestoreClient] Initialized with service account: {cred_path}")
                else:
                    # Default credentials (works on GCP, or raises if missing)
                    firebase_admin.initialize_app()
                    logger.info("[FirestoreClient] Initialized with default credentials")
            except Exception as e:
                logger.error(f"[FirestoreClient] Initialization failed: {e}")
                raise RuntimeError(f"Firebase Admin SDK initialization failed: {e}") from e

        try:
            self._db = firestore.AsyncClient()
            self._initialized = True
            logger.info("[FirestoreClient] Firestore AsyncClient ready")
        except Exception as e:
            logger.error(f"[FirestoreClient] AsyncClient instantiation failed: {e}")
            raise RuntimeError(f"Firestore AsyncClient instantiation failed: {e}") from e

    @property
    def db(self) -> AsyncClient:
        """Get the Firestore async client instance."""
        if not self._initialized:
            self._initialize()
        return self._db

    # ═══════════════════════════════════════════════════════════════════════════
    # Incident Queries
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_nearby_incidents(
        self,
        latitude: float,
        longitude: float,
        radius_km: float = 2.0,
        limit: int = 50,
        verified_only: bool = True,
        min_severity: int = 1,
        categories: Optional[List[str]] = None,
    ) -> List[Dict[str, Any]]:
        """
        Get incidents near a location using geohash prefix queries.

        This performs a bounding-box query using geohash neighbors,
        then filters by exact haversine distance in-memory.

        Args:
            latitude: Center latitude
            longitude: Center longitude
            radius_km: Search radius in kilometers
            limit: Maximum results
            verified_only: Only return verified incidents
            min_severity: Minimum severity (1-10)
            categories: Optional list of category filters

        Returns:
            List of incident dicts sorted by distance
        """
        # Determine geohash precision based on radius
        if radius_km <= 0.5:
            precision = 7
        elif radius_km <= 2.0:
            precision = 6
        elif radius_km <= 10.0:
            precision = 5
        else:
            precision = 4

        center_hash = encode_geohash(latitude, longitude, precision)
        neighbors = geohash_neighbors(center_hash)
        search_hashes = [center_hash] + neighbors

        incidents = []

        for ghash in search_hashes:
            query = (
                self.db.collection(INCIDENTS)
                .where(filter=FieldFilter("geohash", ">=", ghash))
                .where(filter=FieldFilter("geohash", "<", ghash + "\uf8ff"))
            )

            if verified_only:
                query = query.where(filter=FieldFilter("verified", "==", True))

            docs = await query.limit(limit).get()

            for doc in docs:
                data = doc.to_dict()
                data["_id"] = doc.id

                # Apply in-memory filters
                inc_sev = data.get("severity", 0)
                if inc_sev < min_severity:
                    continue

                if categories and data.get("category") not in categories:
                    continue

                # Calculate exact distance
                inc_lat = data.get("latitude", 0)
                inc_lng = data.get("longitude", 0)
                dist = haversine_km(latitude, longitude, inc_lat, inc_lng)

                if dist <= radius_km:
                    data["_distanceKm"] = round(dist, 3)
                    incidents.append(data)

        # Sort by distance and deduplicate
        seen = set()
        unique = []
        for inc in sorted(incidents, key=lambda x: x["_distanceKm"]):
            if inc["_id"] not in seen:
                seen.add(inc["_id"])
                unique.append(inc)

        return unique[:limit]

    async def get_incidents_by_city(
        self,
        city: str,
        category: Optional[str] = None,
        days: int = 30,
        limit: int = 100,
    ) -> List[Dict[str, Any]]:
        """Get incidents for a city, optionally filtered by category."""
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)

        query = (
            self.db.collection(INCIDENTS)
            .where(filter=FieldFilter("city", "==", city))
        )

        if category:
            query = query.where(filter=FieldFilter("category", "==", category))

        query = query.where(
            filter=FieldFilter("reportedAt", ">=", cutoff)
        ).order_by("reportedAt", direction=firestore.Query.DESCENDING).limit(limit)

        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    async def get_demo_incidents(self) -> List[Dict[str, Any]]:
        """Get static demo incidents."""
        query = (
            self.db.collection(INCIDENTS)
            .where(filter=FieldFilter("isDemoData", "==", True))
        )
        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    async def create_incident(self, incident_data: Dict[str, Any]) -> str:
        """
        Create a new incident document. Called by the AI service/n8n integration.

        Returns the document ID of the created incident.
        """
        # Ensure geohash is computed
        if "geohash" not in incident_data:
            incident_data["geohash"] = encode_geohash(
                incident_data["latitude"],
                incident_data["longitude"],
                PRECISION["incident"],
            )

        # Set timestamps
        incident_data["createdAt"] = firestore.SERVER_TIMESTAMP
        if "expiresAt" not in incident_data:
            ttl_days = 30
            if incident_data.get("severity", 0) >= 7:
                ttl_days = 90
            incident_data["expiresAt"] = datetime.now(timezone.utc) + timedelta(days=ttl_days)

        # Set defaults
        incident_data.setdefault("verified", False)
        incident_data.setdefault("country", "IN")

        # Generate document ID
        geohash_short = incident_data["geohash"][:6]
        timestamp = datetime.now(timezone.utc).strftime("%Y%m%d")
        doc_id = f"inc_{timestamp}_{geohash_short}"

        # Check for ID collision and add suffix
        doc_ref = self.db.collection(INCIDENTS).document(doc_id)
        existing = await doc_ref.get()
        if existing.exists:
            import uuid
            doc_id = f"{doc_id}_{uuid.uuid4().hex[:4]}"
            doc_ref = self.db.collection(INCIDENTS).document(doc_id)

        incident_data["incidentId"] = doc_id
        await doc_ref.set(incident_data)

        logger.info(f"[FirestoreClient] Created incident: {doc_id}")
        return doc_id

    # ═══════════════════════════════════════════════════════════════════════════
    # Safety Zone Queries
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_zone_safety_score(
        self, latitude: float, longitude: float
    ) -> Optional[Dict[str, Any]]:
        """
        Look up the safety zone containing the given coordinates.

        Returns the zone document or None if no zone exists.
        """
        zone_hash = encode_geohash(latitude, longitude, PRECISION["zone"])
        zone_id = f"zone_{zone_hash}"

        doc = await self.db.collection(SAFETY_ZONES).document(zone_id).get()
        if doc.exists:
            return {"_id": doc.id, **doc.to_dict()}

        return None

    async def get_zones_for_route(
        self, route_coords: List[Dict[str, float]]
    ) -> List[Dict[str, Any]]:
        """
        Get all safety zones along a route.
        Deduplicates zones that overlap multiple route coordinates.
        """
        seen_zones = set()
        zones = []

        for coord in route_coords:
            zone_hash = encode_geohash(coord["lat"], coord["lng"], PRECISION["zone"])
            zone_id = f"zone_{zone_hash}"

            if zone_id in seen_zones:
                continue
            seen_zones.add(zone_id)

            doc = await self.db.collection(SAFETY_ZONES).document(zone_id).get()
            if doc.exists:
                zones.append({"_id": doc.id, **doc.to_dict()})

        return zones

    async def get_unsafe_zones(
        self, city: str, limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get the most unsafe zones in a city, sorted by lowest safety score."""
        query = (
            self.db.collection(SAFETY_ZONES)
            .where(filter=FieldFilter("city", "==", city))
            .order_by("womenSafetyScore")
            .limit(limit)
        )

        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    # ═══════════════════════════════════════════════════════════════════════════
    # Road Score Queries
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_road_scores_nearby(
        self, latitude: float, longitude: float, precision: int = 7
    ) -> List[Dict[str, Any]]:
        """Get road segment scores near a location."""
        road_hash = encode_geohash(latitude, longitude, precision)
        neighbors = geohash_neighbors(road_hash)
        search_hashes = [road_hash] + neighbors

        roads = []
        seen = set()

        for ghash in search_hashes:
            query = (
                self.db.collection(ROAD_SCORES)
                .where(filter=FieldFilter("geohash", ">=", ghash))
                .where(filter=FieldFilter("geohash", "<", ghash + "\uf8ff"))
                .limit(20)
            )

            docs = await query.get()
            for doc in docs:
                if doc.id not in seen:
                    seen.add(doc.id)
                    roads.append({"_id": doc.id, **doc.to_dict()})

        return roads

    async def get_unsafe_roads(
        self, city: str, limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get the most unsafe roads in a city for dashboard display."""
        query = (
            self.db.collection(ROAD_SCORES)
            .where(filter=FieldFilter("city", "==", city))
            .order_by("womenSafetyScore")
            .limit(limit)
        )

        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    # ═══════════════════════════════════════════════════════════════════════════
    # User Reports
    # ═══════════════════════════════════════════════════════════════════════════

    async def submit_user_report(
        self, report_data: Dict[str, Any]
    ) -> str:
        """
        Submit a new user report. Applies validation and defaults.

        Returns the document ID.
        """
        # Compute geohash
        report_data["geohash"] = encode_geohash(
            report_data["latitude"],
            report_data["longitude"],
            PRECISION["incident"],
        )

        # Set defaults
        report_data["moderationStatus"] = "pending"
        report_data["verificationStatus"] = "unverified"
        report_data["upvoteCount"] = 0
        report_data["downvoteCount"] = 0
        report_data["createdAt"] = firestore.SERVER_TIMESTAMP
        report_data["updatedAt"] = firestore.SERVER_TIMESTAMP
        report_data.setdefault("anonymous", True)
        report_data.setdefault("mediaURLs", [])
        report_data.setdefault("mediaThumbnails", [])

        # Generate report ID
        import uuid
        report_id = f"ur_{uuid.uuid4().hex[:8]}"
        report_data["reportId"] = report_id

        doc_ref = self.db.collection(USER_REPORTS).document(report_id)
        await doc_ref.set(report_data)

        logger.info(f"[FirestoreClient] Created user report: {report_id}")
        return report_id

    async def get_nearby_reports(
        self,
        latitude: float,
        longitude: float,
        radius_km: float = 2.0,
        approved_only: bool = True,
        limit: int = 30,
    ) -> List[Dict[str, Any]]:
        """Get user reports near a location."""
        precision = 6 if radius_km <= 2.0 else 5
        center_hash = encode_geohash(latitude, longitude, precision)
        neighbors = geohash_neighbors(center_hash)
        search_hashes = [center_hash] + neighbors

        reports = []
        seen = set()

        for ghash in search_hashes:
            query = (
                self.db.collection(USER_REPORTS)
                .where(filter=FieldFilter("geohash", ">=", ghash))
                .where(filter=FieldFilter("geohash", "<", ghash + "\uf8ff"))
            )

            if approved_only:
                query = query.where(
                    filter=FieldFilter("moderationStatus", "==", "approved")
                )

            docs = await query.limit(limit).get()
            for doc in docs:
                if doc.id not in seen:
                    data = doc.to_dict()
                    dist = haversine_km(
                        latitude, longitude,
                        data.get("latitude", 0), data.get("longitude", 0)
                    )
                    if dist <= radius_km:
                        data["_id"] = doc.id
                        data["_distanceKm"] = round(dist, 3)
                        seen.add(doc.id)
                        reports.append(data)

        return sorted(reports, key=lambda x: x["_distanceKm"])[:limit]

    # ═══════════════════════════════════════════════════════════════════════════
    # Emergency Services
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_nearby_emergency_services(
        self,
        latitude: float,
        longitude: float,
        service_type: Optional[str] = None,
        radius_km: float = 5.0,
        limit: int = 20,
    ) -> List[Dict[str, Any]]:
        """
        Get nearby emergency services (hospitals, police, SHE Teams).

        Args:
            service_type: Filter by type ('hospital', 'police_station', 'she_team', etc.)
        """
        precision = 5  # ~5km cells for emergency services
        center_hash = encode_geohash(latitude, longitude, precision)
        neighbors = geohash_neighbors(center_hash)
        search_hashes = [center_hash] + neighbors

        services = []
        seen = set()

        for ghash in search_hashes:
            query = self.db.collection(EMERGENCY_SERVICES)

            if service_type:
                query = query.where(filter=FieldFilter("type", "==", service_type))

            query = (
                query.where(filter=FieldFilter("geohash", ">=", ghash))
                .where(filter=FieldFilter("geohash", "<", ghash + "\uf8ff"))
                .limit(limit)
            )

            docs = await query.get()
            for doc in docs:
                if doc.id not in seen:
                    data = doc.to_dict()
                    dist = haversine_km(
                        latitude, longitude,
                        data.get("latitude", 0), data.get("longitude", 0)
                    )
                    if dist <= radius_km:
                        data["_id"] = doc.id
                        data["_distanceKm"] = round(dist, 3)
                        seen.add(doc.id)
                        services.append(data)

        return sorted(services, key=lambda x: x["_distanceKm"])[:limit]

    # ═══════════════════════════════════════════════════════════════════════════
    # RSS Deduplication
    # ═══════════════════════════════════════════════════════════════════════════

    async def check_rss_duplicate(self, article_url: str) -> bool:
        """Check if an RSS article has already been processed."""
        article_hash = hashlib.sha256(article_url.encode()).hexdigest()
        doc_id = f"rss_{article_hash[:12]}"

        doc = await self.db.collection(RSS_LOGS).document(doc_id).get()
        return doc.exists

    async def log_rss_processing(
        self,
        article_url: str,
        article_title: str,
        feed_source: str,
        incident_id: Optional[str] = None,
        is_duplicate: bool = False,
        duration_ms: int = 0,
        extracted_category: Optional[str] = None,
        extracted_location: Optional[str] = None,
        error: Optional[str] = None,
    ) -> str:
        """Log an RSS article processing result."""
        article_hash = hashlib.sha256(article_url.encode()).hexdigest()
        doc_id = f"rss_{article_hash[:12]}"

        log_data = {
            "logId": doc_id,
            "articleHash": article_hash,
            "articleURL": article_url,
            "feedSource": feed_source,
            "articleTitle": article_title,
            "processed": True,
            "duplicate": is_duplicate,
            "duplicateOfHash": None,
            "processingDurationMs": duration_ms,
            "extractedCategory": extracted_category,
            "extractedLocation": extracted_location,
            "timestamp": firestore.SERVER_TIMESTAMP,
            "error": error,
        }

        if incident_id:
            log_data["incidentRef"] = self.db.collection(INCIDENTS).document(incident_id)

        await self.db.collection(RSS_LOGS).document(doc_id).set(log_data)
        return doc_id

    # ═══════════════════════════════════════════════════════════════════════════
    # Route History
    # ═══════════════════════════════════════════════════════════════════════════

    async def save_route_history(
        self, route_data: Dict[str, Any]
    ) -> str:
        """Save a generated route for analytics."""
        import uuid

        route_id = f"rt_{datetime.now(timezone.utc).strftime('%Y%m%d')}_{route_data.get('userId', 'anon')[:6]}_{uuid.uuid4().hex[:4]}"
        route_data["routeId"] = route_id
        route_data["timestamp"] = firestore.SERVER_TIMESTAMP

        # Compute geohashes for origin/destination
        origin = route_data.get("origin", {})
        destination = route_data.get("destination", {})
        if origin.get("latitude") and origin.get("longitude"):
            route_data["originGeohash"] = encode_geohash(
                origin["latitude"], origin["longitude"], PRECISION["road_segment"]
            )
        if destination.get("latitude") and destination.get("longitude"):
            route_data["destinationGeohash"] = encode_geohash(
                destination["latitude"], destination["longitude"], PRECISION["road_segment"]
            )

        await self.db.collection(ROUTE_HISTORY).document(route_id).set(route_data)
        logger.info(f"[FirestoreClient] Saved route history: {route_id}")
        return route_id

    async def get_user_routes(
        self, user_id: str, limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get a user's route history, most recent first."""
        query = (
            self.db.collection(ROUTE_HISTORY)
            .where(filter=FieldFilter("userId", "==", user_id))
            .order_by("timestamp", direction=firestore.Query.DESCENDING)
            .limit(limit)
        )

        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    # ═══════════════════════════════════════════════════════════════════════════
    # Heatmap Data
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_heatmap_data(
        self,
        city: str,
        days: int = 30,
    ) -> List[Dict[str, Any]]:
        """
        Get incident heatmap data for a city.
        Returns lightweight lat/lng/severity points for map visualization.
        """
        cutoff = datetime.now(timezone.utc) - timedelta(days=days)

        query = (
            self.db.collection(INCIDENTS)
            .where(filter=FieldFilter("city", "==", city))
            .where(filter=FieldFilter("verified", "==", True))
            .where(filter=FieldFilter("reportedAt", ">=", cutoff))
            .order_by("reportedAt", direction=firestore.Query.DESCENDING)
            .limit(500)
        )

        docs = await query.get()

        heatmap_points = []
        for doc in docs:
            data = doc.to_dict()
            heatmap_points.append({
                "lat": data.get("latitude"),
                "lng": data.get("longitude"),
                "severity": data.get("severity", 5),
                "category": data.get("category"),
                "weight": data.get("severity", 5) / 10.0,
            })

        return heatmap_points

    # ═══════════════════════════════════════════════════════════════════════════
    # System Config
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_routing_weights(self) -> Dict[str, Any]:
        """Get the current routing engine weights from system_config."""
        doc = await self.db.collection(SYSTEM_CONFIG).document("routing_weights").get()
        if doc.exists:
            return doc.to_dict()

        # Return defaults if config doesn't exist
        return {
            "weights": {
                "incidentSeverity": 0.30,
                "incidentDensity": 0.20,
                "lightingScore": 0.15,
                "cctvCoverage": 0.10,
                "policePresence": 0.10,
                "trafficDensity": 0.08,
                "timeOfDay": 0.05,
                "weatherImpact": 0.02,
            },
            "nightMultiplier": 1.5,
            "recentIncidentDecayHours": 72,
        }

    async def get_geohash_config(self) -> Dict[str, Any]:
        """Get geohash precision configuration."""
        doc = await self.db.collection(SYSTEM_CONFIG).document("geohash_config").get()
        if doc.exists:
            return doc.to_dict()
        return {"precisions": PRECISION}

    # ═══════════════════════════════════════════════════════════════════════════
    # Police Updates
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_active_police_updates(
        self, city: str, limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get active police updates/advisories for a city."""
        query = (
            self.db.collection(POLICE_UPDATES)
            .where(filter=FieldFilter("city", "==", city))
            .where(filter=FieldFilter("active", "==", True))
            .order_by("publishedAt", direction=firestore.Query.DESCENDING)
            .limit(limit)
        )

        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    # ═══════════════════════════════════════════════════════════════════════════
    # Analytics
    # ═══════════════════════════════════════════════════════════════════════════

    async def get_analytics(
        self, date: Optional[str] = None
    ) -> Optional[Dict[str, Any]]:
        """Get analytics for a specific date (YYYY-MM-DD). Defaults to today."""
        if not date:
            date = datetime.now(timezone.utc).strftime("%Y-%m-%d")

        doc = await self.db.collection(ANALYTICS).document(date).get()
        if doc.exists:
            return {"_id": doc.id, **doc.to_dict()}
        return None

    async def get_analytics_range(
        self, start_date: str, end_date: str
    ) -> List[Dict[str, Any]]:
        """Get analytics for a date range."""
        query = (
            self.db.collection(ANALYTICS)
            .where(filter=FieldFilter("date", ">=", start_date))
            .where(filter=FieldFilter("date", "<=", end_date))
            .order_by("date")
        )

        docs = await query.get()
        return [{"_id": doc.id, **doc.to_dict()} for doc in docs]

    async def update_safety_zone(self, incident: Dict[str, Any]) -> None:
        """Update the safety zone containing the incident."""
        lat = incident.get("latitude")
        lon = incident.get("longitude")
        if lat is None or lon is None:
            return
            
        zone_hash = encode_geohash(lat, lon, PRECISION["zone"])
        zone_id = f"zone_{zone_hash}"
        zone_ref = self.db.collection(SAFETY_ZONES).document(zone_id)
        
        transaction = self.db.transaction()
        
        @async_transactional
        async def _tx(tx: Any) -> None:
            snapshot = await zone_ref.get(transaction=tx)
            reported_at = incident.get("reportedAt") or firestore.SERVER_TIMESTAMP
            
            if snapshot.exists:
                data = snapshot.to_dict()
                new_count = data.get("incidentCount", 0) + 1
                new_count_7d = data.get("incidentCount7d", 0) + 1
                new_count_30d = data.get("incidentCount30d", 0) + 1
                
                penalty = incident.get("severity", 5) * 2
                old_score = data.get("womenSafetyScore", 50)
                new_score = max(0.0, min(100.0, old_score - penalty / new_count))
                
                radius = data.get("radius", 500)
                area = math.pi * ((radius / 1000.0) ** 2)
                crime_density = new_count / area
                
                top_cats = data.get("topCategories", [])
                found = False
                for item in top_cats:
                    if item.get("category") == incident.get("category"):
                        item["count"] = item.get("count", 0) + 1
                        found = True
                        break
                if not found:
                    top_cats.append({"category": incident.get("category"), "count": 1})
                top_cats.sort(key=lambda x: x.get("count", 0), reverse=True)
                top3 = top_cats[:3]
                
                tx.update(zone_ref, {
                    "incidentCount": new_count,
                    "incidentCount7d": new_count_7d,
                    "incidentCount30d": new_count_30d,
                    "womenSafetyScore": int(round(new_score)),
                    "crimeDensity": round(crime_density * 10.0) / 10.0,
                    "topCategories": top3,
                    "lastUpdated": firestore.SERVER_TIMESTAMP,
                    "lastIncidentAt": reported_at
                })
            else:
                c_lat, c_lon = decode_geohash(zone_hash)
                initial_score = max(0, 100 - incident.get("severity", 5) * 5)
                radius = 500
                area = math.pi * ((radius / 1000.0) ** 2)
                
                tx.set(zone_ref, {
                    "zoneId": zone_id,
                    "geohash": zone_hash,
                    "centerLatitude": c_lat,
                    "centerLongitude": c_lon,
                    "radius": radius,
                    "city": incident.get("city", "Unknown"),
                    "state": incident.get("state", ""),
                    "incidentCount": 1,
                    "incidentCount7d": 1,
                    "incidentCount30d": 1,
                    "womenSafetyScore": initial_score,
                    "crimeDensity": round((1.0 / area) * 10.0) / 10.0,
                    "lightingScore": 50,
                    "cctvCoverage": 50,
                    "policePresence": 50,
                    "safeCorridor": False,
                    "topCategories": [{"category": incident.get("category"), "count": 1}],
                    "lastUpdated": firestore.SERVER_TIMESTAMP,
                    "lastIncidentAt": reported_at
                })
                
        try:
            await _tx(transaction)
            logger.info(f"[FirestoreClient] Transaction updated zone: {zone_id}")
        except Exception as e:
            logger.error(f"[FirestoreClient] Error updating safety zone {zone_id}: {e}")

    async def update_nearby_road_scores(self, incident: Dict[str, Any]) -> None:
        """Update road segment safety scores near the incident location."""
        lat = incident.get("latitude")
        lon = incident.get("longitude")
        if lat is None or lon is None:
            return
            
        inc_geohash = encode_geohash(lat, lon, PRECISION["road_segment"])
        neighbors = geohash_neighbors(inc_geohash)
        search_hashes = [inc_geohash] + neighbors
        
        batch = self.db.batch()
        updated_count = 0
        
        try:
            for ghash in search_hashes:
                query = (
                    self.db.collection(ROAD_SCORES)
                    .where(filter=FieldFilter("geohash", ">=", ghash))
                    .where(filter=FieldFilter("geohash", "<", ghash + "\uf8ff"))
                    .limit(10)
                )
                
                docs = await query.get()
                for doc in docs:
                    data = doc.to_dict()
                    new_recent = data.get("recentIncidents", 0) + 1
                    
                    severity_factor = incident.get("severity", 5) / 10.0
                    degradation = severity_factor * 5.0
                    
                    new_avg = max(0.0, data.get("averageSafetyScore", 50.0) - degradation)
                    new_women = max(0.0, data.get("womenSafetyScore", 50.0) - (degradation * 1.2))
                    new_night = max(0.0, data.get("nightSafetyScore", 50.0) - (degradation * 1.5))
                    
                    batch.update(doc.reference, {
                        "recentIncidents": new_recent,
                        "averageSafetyScore": int(round(new_avg)),
                        "womenSafetyScore": int(round(new_women)),
                        "nightSafetyScore": int(round(new_night)),
                        "updatedAt": firestore.SERVER_TIMESTAMP
                    })
                    updated_count += 1
                    
            if updated_count > 0:
                await batch.commit()
                logger.info(f"[FirestoreClient] Batch updated {updated_count} road scores")
        except Exception as e:
            logger.error(f"[FirestoreClient] Error updating nearby road scores: {e}")


# ─── Singleton Instance ──────────────────────────────────────────────────────
firestore_client = FirestoreClient()
