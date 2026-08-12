import logging
import os
from typing import Any, Dict, List, Optional
import httpx
from fastapi import HTTPException, status

from app.core.config import settings

logger = logging.getLogger(__name__)


class SLMProvider:
    """Provider interface for lightweight Small Language Model (SLM) inference.
    
    Defaults to Qwen3-4B via an OpenAI-compatible HTTP inference endpoint.
    Configurable via environment variables:
      - SAHA_AI_MODEL
      - SAHA_AI_BASE_URL
      - SAHA_AI_API_KEY
    """

    def __init__(self):
        self._model = settings.saha_ai_model or os.getenv("SAHA_AI_MODEL", "qwen3-4b")
        self._base_url = (settings.saha_ai_base_url or os.getenv("SAHA_AI_BASE_URL", "https://api.together.xyz/v1")).rstrip("/")
        self._api_key = settings.saha_ai_api_key or os.getenv("SAHA_AI_API_KEY", "")

    @property
    def model_name(self) -> str:
        return self._model

    @property
    def base_url(self) -> str:
        return self._base_url

    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        temperature: float = 0.7,
        max_tokens: int = 512,
        timeout_seconds: float = 15.0,
    ) -> str:
        """Sends chat completion request to the OpenAI-compatible SLM inference provider."""
        url = f"{self._base_url}/chat/completions"
        headers = {"Content-Type": "application/json"}
        if self._api_key:
            headers["Authorization"] = f"Bearer {self._api_key}"

        payload = {
            "model": self._model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        if settings.debug_ai:
            logger.info(f"[SLMProvider] Sending request to {url} (Model: {self._model})")

        try:
            async with httpx.AsyncClient(timeout=timeout_seconds) as client:
                resp = await client.post(url, json=payload, headers=headers)
                if resp.status_code == 200:
                    data = resp.json()
                    choices = data.get("choices", [])
                    if choices and "message" in choices[0] and "content" in choices[0]["message"]:
                        content = choices[0]["message"]["content"]
                        if content:
                            return content.strip()
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail="SLM provider returned malformed chat response structure.",
                    )
                else:
                    logger.error(f"[SLMProvider] Inference endpoint HTTP {resp.status_code}: {resp.text[:300]}")
                    raise HTTPException(
                        status_code=resp.status_code if resp.status_code in [400, 401, 403, 404, 429] else status.HTTP_502_BAD_GATEWAY,
                        detail=f"Saha AI SLM inference error (HTTP {resp.status_code})",
                    )
        except (httpx.ConnectError, httpx.NetworkError) as net_err:
            logger.error(f"[SLMProvider] Network failure connecting to {url}: {net_err}")
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Saha AI is temporarily unavailable. Please try again.",
            )
        except httpx.TimeoutException as time_err:
            logger.error(f"[SLMProvider] Timeout connecting to {url}: {time_err}")
            raise HTTPException(
                status_code=status.HTTP_504_GATEWAY_TIMEOUT,
                detail="Saha AI request timed out. Please try again.",
            )


slm_provider = SLMProvider()
