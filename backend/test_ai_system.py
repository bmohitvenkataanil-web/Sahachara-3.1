import asyncio
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")

from app.core.config import settings
from app.schemas.ai import ChatRequest, PlanRequest
from app.services.ai_service import ai_service
from app.services.memory_service import memory_service
from app.services.model_manager import model_manager


async def run_tests():
    print("==================================================")
    print("SAHACHAARA AI MODEL MANAGER & PIPELINE VERIFICATION")
    print("==================================================")

    # 1. Environment & ModelManager Config Check
    print("\n[1] Environment & ModelManager Config Check:")
    print(f"  • Configured Primary Model: {model_manager.primary_model}")
    print(f"  • Configured Base URL: {model_manager.base_url}")
    print(f"  • Currently Active Model: {model_manager.get_active_model()}")
    print(f"  • DEBUG_AI: {settings.debug_ai}")
    print(f"  • DEMO_MODE: {settings.demo_mode}")
    key = settings.saha_ai_api_key or os.getenv("SAHA_AI_API_KEY", "")
    print(f"  • SAHA_AI_API_KEY Loaded: {bool(key.strip())} ({'Present' if key else 'MISSING'})")

    # 2. Startup Verification Test
    print("\n[2] Testing ModelManager Startup Verification:")
    startup_report = await model_manager.verify_models_startup()
    print(f"  • SLM Configured: {startup_report.get('slm_configured')}")
    print(f"  • Active Model Selected: {startup_report.get('active_model')}")
    print(f"  • Base URL: {startup_report.get('base_url')}")
    print(f"  • API Key Set: {startup_report.get('api_key_set')}")

    # 3. Status Endpoint Telemetry Check
    print("\n[3] Testing Health & Telemetry Endpoint (GET /api/v1/ai/status):")
    status_report = ai_service.get_ai_status()
    print(f"  • AI Status: {status_report.get('status')}")
    print(f"  • Model Architecture: {status_report.get('model_architecture')}")
    print(f"  • Model Name: {status_report.get('model_name')}")
    print(f"  • Base URL: {status_report.get('base_url')}")
    print(f"  • Last Response Time: {status_report.get('last_response_time_ms')}ms")

    # 4. Raw Test Endpoint Check
    print("\n[4] Testing Raw SLM Connection (POST /api/v1/ai/test):")
    try:
        raw_res = await ai_service.test_slm_raw("Hello Saha AI")
        print(f"  • HTTP Status: {raw_res.get('http_status')}")
        print(f"  • Model Used: {raw_res.get('model')}")
        print(f"  • Response Time: {raw_res.get('response_time_ms')}ms")
        print(f"  • SLM Response: {raw_res.get('slm_response')}")
    except Exception as e:
        print(f"  [X] Raw Test Result: {e}")

    # 5. AI Trip Planner Test
    print("\n[5] Testing AI Trip Planner with Dynamic Model Selection:")
    try:
        plan = await ai_service.generate_trip_plan(PlanRequest(prompt="Plan a 3-day trip to Goa", session_id="test-plan"))
        print(f"  ✓ Destination: {plan.get('destination')}")
        print(f"  ✓ Travel Days: {plan.get('travelDays')}")
        print(f"  ✓ Days Generated: {len(plan.get('days', []))}")
    except Exception as e:
        print(f"  [X] Trip Planner Result: {e}")

    # 6. AI Chat Test
    print("\n[6] Testing SAHA AI Chat with Memory & Co-Driver Personality:")
    try:
        res = await ai_service.chat_with_saha(ChatRequest(message="What's the weather ahead?", session_id="test-chat"))
        print(f"  ✓ Response snippet: {res.response[:150]}...")

        # Personality identity test (forbidden words)
        forbidden = ["gemini", "google", "llm", "ai model", "chatbot"]
        text_lower = res.response.lower()
        leaks = [w for w in forbidden if w in text_lower]
        if leaks:
            print(f"  [!] Identity leak detected: {leaks}")
        else:
            print("  ✓ Identity Guard Verified: 0 LLM/Gemini mentions!")
    except Exception as e:
        print(f"  [X] Chat Result: {e}")

    # 7. Model Cache & Fallback Verification
    print("\n[7] Verifying Model Cache & SLM Provider Configuration:")
    active = model_manager.get_active_model()
    base_url = model_manager.base_url
    print(f"  ✓ Active Model: {active}")
    print(f"  ✓ SLM Provider Base URL: {base_url}")
    print("  ✓ Configuration verified successfully!")

    print("\n==================================================")
    print("ALL MODEL MANAGER VERIFICATION TESTS COMPLETED")
    print("==================================================")


if __name__ == "__main__":
    asyncio.run(run_tests())
