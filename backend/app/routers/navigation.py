from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.core.database import get_db
from app.schemas.navigation import (
    SearchRequest,
    SearchResponse,
    RouteRequest,
    RouteResponse,
    RerouteRequest,
    NavigationSessionRequest,
    NavigationSessionResponse,
    LatLng,
)
from app.services.journey_support import journey_support_service
from app.services.navigation.geocoding_service import geocoding_service
from app.services.navigation.routing_service import routing_service
from app.services.navigation.rerouting_service import rerouting_service
from app.services.navigation.navigation_session import navigation_session_service

router = APIRouter()


# ─── 1. Nominatim Geocoding Search ─────────────────────────────────────────────
@router.post("/search", response_model=SearchResponse, summary="Search destinations using Nominatim")
async def search_destinations(req: SearchRequest):
    """Geocodes destination query strings using Nominatim with optional location bias."""
    try:
        results = await geocoding_service.search_places(
            query=req.query,
            bias_lat=req.lat,
            bias_lng=req.lng,
            limit=5
        )
        return {"results": results}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to geocode location search: {str(e)}"
        )


# ─── 2. Valhalla Route Calculation ──────────────────────────────────────────────
@router.post("/routes", response_model=RouteResponse, summary="Calculate route options using Valhalla")
async def calculate_routes(req: RouteRequest, db: Session = Depends(get_db)):
    """Calculates route strategies (Fastest, Safest, Balanced) via Valhalla and safety intelligence."""
    try:
        origin_dict = {"lat": req.origin.lat, "lng": req.origin.lng}
        dest_dict = {"lat": req.destination.lat, "lng": req.destination.lng}

        routes = await routing_service.calculate_routes(
            origin=origin_dict,
            destination=dest_dict,
            profile=req.profile,
            db=db
        )

        selected_id = routes[0]["id"] if routes else "safest"
        return {
            "status": "success",
            "routes": routes,
            "selectedRouteId": selected_id
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to calculate route: {str(e)}"
        )


# ─── 3. Off-Route Recalculation ────────────────────────────────────────────────
@router.post("/reroute", response_model=RouteResponse, summary="Recalculate route when off-route")
async def reroute_navigation(req: RerouteRequest, db: Session = Depends(get_db)):
    """Recalculates updated navigation route from current position when user deviates off-route."""
    try:
        current_dict = {"lat": req.currentPosition.lat, "lng": req.currentPosition.lng}
        dest_dict = {"lat": req.destination.lat, "lng": req.destination.lng}

        routes = await rerouting_service.recalculate_route(
            current_pos=current_dict,
            destination=dest_dict,
            db=db
        )

        return {
            "status": "success",
            "routes": routes,
            "selectedRouteId": routes[0]["id"] if routes else "safest"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to recalculate reroute: {str(e)}"
        )


# ─── 4. Navigation Session Management ──────────────────────────────────────────
@router.post("/session", response_model=NavigationSessionResponse, summary="Create active navigation session")
async def create_navigation_session(req: NavigationSessionRequest):
    """Initializes or updates an active navigation session."""
    try:
        sess = navigation_session_service.create_session(
            route_id=req.routeId,
            origin={"lat": req.origin.lat, "lng": req.origin.lng},
            destination={"lat": req.destination.lat, "lng": req.destination.lng},
            session_id=req.session_id
        )
        return {
            "sessionId": sess["session_id"],
            "status": sess["status"],
            "message": "Navigation session active"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create navigation session: {str(e)}"
        )


# ─── 5. Journey Support POI Endpoint ───────────────────────────────────────────
class JourneySupportRequest(BaseModel):
    routeId: str
    currentPosition: LatLng
    routeGeometry: List[LatLng]


@router.post("/journey-support", summary="Get dynamic journey support POIs")
async def get_journey_support(payload: JourneySupportRequest):
    """Retrieves emergency support POIs (hospitals, police stations, fuel) along route."""
    current_pos = {"lat": payload.currentPosition.lat, "lng": payload.currentPosition.lng}
    route_geom = [{"lat": pt.lat, "lng": pt.lng} for pt in payload.routeGeometry]

    result = await journey_support_service.get_journey_support(
        route_id=payload.routeId,
        current_position=current_pos,
        route_geometry=route_geom
    )
    return result
