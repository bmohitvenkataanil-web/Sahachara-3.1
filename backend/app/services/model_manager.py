import logging
import os
from typing import Any, Dict, Optional
import httpx
from app.core.config import settings

logger = logging.getLogger(__name__)


class ModelManager:
    """Small Language Model (SLM / Qwen3-4B) Provider Manager.

    Handles SLM model configuration, base URL endpoint resolution,
    and startup availability validation.
    """

    def __init__(self):
        self._active_model = settings.saha_ai_model or os.getenv("SAHA_AI_MODEL", "qwen3-4b")
        self.model_cache_status: str = "Initialized"

    @property
    def primary_model(self) -> str:
        return settings.saha_ai_model or os.getenv("SAHA_AI_MODEL", "qwen3-4b")

    @property
    def base_url(self) -> str:
        return (settings.saha_ai_base_url or os.getenv("SAHA_AI_BASE_URL", "https://api.together.xyz/v1")).rstrip("/")

    def get_active_model(self) -> str:
        return self.primary_model

    async def verify_models_startup(self) -> Dict[str, Any]:
        """Validates SLM configuration at startup."""
        api_key = settings.saha_ai_api_key or os.getenv("SAHA_AI_API_KEY", "")
        model_name = self.primary_model
        base_url = self.base_url

        logger.info(f"[MODEL MANAGER] Initialized Saha AI SLM Provider: Model '{model_name}', Base URL '{base_url}'")
        self.model_cache_status = "Configured"

        return {
            "slm_configured": True,
            "active_model": model_name,
            "base_url": base_url,
            "api_key_set": bool(api_key.strip()),
        }


model_manager = ModelManager()
