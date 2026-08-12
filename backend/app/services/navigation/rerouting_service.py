"""
Rerouting Service — Monitors GPS trajectory deviations and triggers route recalculation.
"""

import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from app.services.safety_service import safety_service
from app.services.navigation.routing_service import routing_service

logger = logging.getLogger(__name__)


class ReroutingService:
    @staticmethod
    def is_off_route(
        current_pos: Dict[str, float],
        route_coords: List[Dict[str, float]],
        threshold_km: float = 0.05  # 50 meters
    ) -> bool:
        if not route_coords:
            return False
        
        # Calculate minimum distance from current_pos to any point on route geometry
        min_dist = float("inf")
        for pt in route_coords:
            dist = safety_service.calculate_haversine_km(
                current_pos["lat"], current_pos["lng"],
                pt["lat"], pt["lng"]
            )
            if dist < min_dist:
                min_dist = dist
                
        return min_dist > threshold_km

    async def recalculate_route(
        self,
        current_pos: Dict[str, float],
        destination: Dict[str, float],
        db: Optional[Session] = None
    ) -> List[Dict[str, Any]]:
        logger.info(f"[ReroutingService] Recalculating route from current location ({current_pos['lat']}, {current_pos['lng']}) to destination ({destination['lat']}, {destination['lng']})")
        routes = await routing_service.calculate_routes(current_pos, destination, profile="auto", db=db)
        return routes


rerouting_service = ReroutingService()
