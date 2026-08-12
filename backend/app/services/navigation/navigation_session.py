"""
Navigation Session Service — Manages in-flight navigation session states.
"""

import uuid
import logging
from datetime import datetime, timezone
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)


class NavigationSessionService:
    def __init__(self):
        self.active_sessions: Dict[str, Dict[str, Any]] = {}

    def create_session(
        self,
        route_id: str,
        origin: Dict[str, float],
        destination: Dict[str, float],
        session_id: Optional[str] = None
    ) -> Dict[str, Any]:
        sid = session_id or f"nav_{uuid.uuid4().hex[:8]}"
        session_data = {
            "session_id": sid,
            "route_id": route_id,
            "origin": origin,
            "destination": destination,
            "status": "active",
            "started_at": datetime.now(timezone.utc).isoformat(),
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        self.active_sessions[sid] = session_data
        logger.info(f"[NavigationSessionService] Created active navigation session '{sid}'")
        return session_data

    def get_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        return self.active_sessions.get(session_id)

    def update_session_status(self, session_id: str, status: str) -> bool:
        if session_id in self.active_sessions:
            self.active_sessions[session_id]["status"] = status
            self.active_sessions[session_id]["updated_at"] = datetime.now(timezone.utc).isoformat()
            return True
        return False


navigation_session_service = NavigationSessionService()
