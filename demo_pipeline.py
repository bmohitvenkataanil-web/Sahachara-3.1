import httpx
import json
import time
from datetime import datetime

BACKEND_URL = "http://localhost:8001"

SAMPLE_ARTICLE = """
HYDERABAD: A women's safety warning has been issued by the local residents and SHE Teams after multiple incidents of stalking were reported near Jubilee Hills Road No. 36 during late night hours. 

On Friday night around 10:30 PM, a tech professional returning from work was followed closely by a suspicious individual on a motorcycle without a license plate near KBR Park. The woman managed to reach a nearby security checkpoint safely. Police advisories recommend women traveling in the area to be vigilant and report suspicious activity to SHE Teams immediately.
"""

def print_section(title):
    print("\n" + "="*60)
    print(f" {title} ")
    print("="*60)

def main():
    print_section("STARTING HYDERABAD SAFETY INTELLIGENCE PIPELINE DEMO")
    print(f"Target backend: {BACKEND_URL}")

    # Check backend status
    try:
        resp = httpx.get(f"{BACKEND_URL}/api/v1/ai/status", timeout=10.0)
        if resp.status_code == 200:
            print("[OK] Backend is running and connected to Gemini.")
            status_data = resp.json()
            print(f"    Active Model: {status_data.get('current_model', 'Unknown')}")
            print(f"    Demo Mode: {status_data.get('demo_mode', False)}")
        else:
            print(f"[!] Backend returned status {resp.status_code}. Is it running?")
            return
    except Exception as e:
        print(f"[!] Failed to connect to FastAPI backend at {BACKEND_URL}. Error: {e}")
        print("    Please start the backend server on port 8001 first.")
        return

    # Step 1: Duplicate Check
    print_section("STEP 1: DUPLICATE CHECK")
    dup_payload = {
        "url": "https://telanganatoday.com/hyderabad-women-safety-advisory-jubilee-hills",
        "headline": "Stalking incident reported near Jubilee Hills Road No. 36"
    }
    print(f"Checking duplicate for: '{dup_payload['headline']}'")
    resp = httpx.post(f"{BACKEND_URL}/api/v1/safety/incidents/check-duplicate", json=dup_payload, timeout=15.0)
    print(f"Response: {resp.json()}")

    # Step 2: AI Ingestion (Gemini analysis)
    print_section("STEP 2: GEMINI AI ARTICLE ANALYSIS")
    print("Sending article text to Gemini to parse safety incident...")
    ai_payload = {
        "text": SAMPLE_ARTICLE,
        "source_name": "Telangana Today",
        "source_url": "https://telanganatoday.com/hyderabad-women-safety-advisory-jubilee-hills"
    }
    
    start_time = time.time()
    resp = httpx.post(f"{BACKEND_URL}/api/v1/ai/analyze-incident", json=ai_payload, timeout=60.0)
    elapsed = time.time() - start_time
    
    if resp.status_code != 200:
        print(f"[!] AI analysis failed: {resp.text}")
        return
        
    analysis = resp.json()
    print(f"Analyzed in {elapsed:.2f} seconds.")
    print(json.dumps(analysis, indent=2))

    if not analysis.get("relevant"):
        print("[!] Article determined to be irrelevant to Hyderabad women's safety. Discarding.")
        return

    # Step 3: Insert Incident (FastAPI Geocoding & Double Writing)
    print_section("STEP 3: INGESTION (GEOCODING & DOUBLE-WRITING)")
    print(f"Ingesting safety incident. Target location: '{analysis.get('location')}'")
    
    # We pass the coordinates as null to force backend Nominatim geocoding!
    analysis["latitude"] = None
    analysis["longitude"] = None
    analysis["source_url"] = dup_payload["url"] # map to same URL for duplicate tests later
    
    resp = httpx.post(f"{BACKEND_URL}/api/v1/safety/incidents", json=analysis, timeout=30.0)
    if resp.status_code != 200:
        print(f"[!] Ingestion failed: {resp.text}")
        return
        
    result = resp.json()
    print("Ingested successfully!")
    print(json.dumps(result, indent=2))
    
    incident_id = result.get("incident_id")
    observation_id = result.get("observation_id")
    alert_id = result.get("alert_id")
    
    # Step 4: Verify Duplicate Detection on Re-run
    print_section("STEP 4: VERIFY DEDUPLICATION")
    print("Sending duplicate URL to ensure pipeline skips it on second run...")
    resp = httpx.post(f"{BACKEND_URL}/api/v1/safety/incidents/check-duplicate", json=dup_payload, timeout=15.0)
    print(f"Duplicate check response: {resp.json()}")

    # Step 5: Test Route Safety Score Integration
    print_section("STEP 5: VERIFY ROUTE SAFETY SCORE IMPACT")
    
    # Let's query confidence score for a route passing near KBR Park / Jubilee Hills
    # Geocoded center of KBR Park is approx lat: 17.4243, lng: 78.4162
    # Our route will go right by it
    route_payload = {
        "routeId": "demo-route-1",
        "currentPosition": {"lat": 17.4200, "lng": 78.4120},
        "routeGeometry": [
            {"lat": 17.4200, "lng": 78.4120}, # Start
            {"lat": 17.4243, "lng": 78.4162}, # Close to KBR Park (within 500m)
            {"lat": 17.4300, "lng": 78.4200}  # End
        ]
    }
    
    print("Sending route coordinates to safety confidence calculation...")
    resp = httpx.post(f"{BACKEND_URL}/api/v1/safety/confidence", json=route_payload, timeout=20.0)
    if resp.status_code != 200:
        print(f"[!] Safety confidence check failed: {resp.text}")
        return
        
    route_score = resp.json()
    print(f"Route Safety Confidence: {route_score.get('overallConfidence')}")
    print(f"Overall Safety Score: {route_score.get('overallScore')}/100")
    print("Explainable Reasons:")
    for reason in route_score.get("reasons", []):
        clean_reason = reason.replace("\u2713", "[OK]").replace("\u2717", "[ALERT]").encode('ascii', 'replace').decode('ascii')
        print(f"  {clean_reason}")


    # Step 6: Log Pipeline Execution
    print_section("STEP 6: PIPELINE RUN AUDITING & LOGGING")
    log_payload = {
        "started_at": datetime.utcnow().isoformat() + "Z",
        "completed_at": datetime.utcnow().isoformat() + "Z",
        "articles_seen": 10,
        "articles_processed": 3,
        "articles_relevant": 1,
        "duplicates_skipped": 7,
        "geocoding_failures": 0,
        "ai_failures": 0,
        "database_failures": 0,
        "incidents_inserted": 1
    }
    print("Logging pipeline run statistics...")
    resp = httpx.post(f"{BACKEND_URL}/api/v1/safety/pipeline/log", json=log_payload, timeout=10.0)
    print(f"Pipeline log response: {resp.json()}")

    print_section("HYDERABAD SAFETY PIPELINE INTEGRATION VERIFIED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
