from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any


class LatLng(BaseModel):
    lat: float = Field(..., ge=-90.0, le=90.0)
    lng: float = Field(..., ge=-180.0, le=180.0)


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, description="Location search query")
    lat: Optional[float] = Field(None, ge=-90.0, le=90.0)
    lng: Optional[float] = Field(None, ge=-180.0, le=180.0)


class SearchResult(BaseModel):
    name: str
    address: str
    lat: float
    lng: float
    type: str = Field(default="place")


class SearchResponse(BaseModel):
    results: List[SearchResult] = Field(default_factory=list)


class RouteRequest(BaseModel):
    origin: LatLng
    destination: LatLng
    profile: str = Field(default="auto", description="auto (driving), pedestrian, bicycle")


class TurnStep(BaseModel):
    maneuver: str = Field(default="straight", description="straight, turn_right, turn_left, u_turn, round_about, arrival")
    instruction: str
    distance_m: float
    duration_s: float
    location: LatLng


class RouteOptionModel(BaseModel):
    id: str
    title: str
    badge: str
    duration: str
    distance: str
    duration_sec: float
    distance_km: float
    safetyScore: int = Field(default=85, ge=0, le=100)
    trafficDelay: str = Field(default="Clear")
    ecoScore: str = Field(default="A Rating")
    coordinates: List[LatLng] = Field(default_factory=list)
    steps: List[TurnStep] = Field(default_factory=list)


class RouteResponse(BaseModel):
    status: str = Field(default="success")
    routes: List[RouteOptionModel] = Field(default_factory=list)
    selectedRouteId: str = Field(default="fastest")


class RerouteRequest(BaseModel):
    currentPosition: LatLng
    destination: LatLng
    session_id: Optional[str] = None


class NavigationSessionRequest(BaseModel):
    session_id: Optional[str] = None
    routeId: str = Field(default="safest")
    origin: LatLng
    destination: LatLng


class NavigationSessionResponse(BaseModel):
    sessionId: str
    status: str = Field(default="active")
    message: str = Field(default="Navigation session active")
