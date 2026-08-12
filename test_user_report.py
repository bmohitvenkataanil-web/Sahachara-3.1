import httpx
import json

BACKEND_URL = "http://localhost:8001"

def test_user_report():
    print("="*60)
    print(" TESTING USER REPORT SUBMISSION ENDPOINT ")
    print("="*60)
    
    report_payload = {
        "latitude": 17.4483,
        "longitude": 78.3741,
        "category": "isolated",
        "severity": 3,
        "description": "Poor network connectivity and isolated street near Gachibowli."
    }
    
    print(f"Submitting user report: {json.dumps(report_payload, indent=2)}")
    
    try:
        resp = httpx.post(f"{BACKEND_URL}/api/v1/safety/reports", json=report_payload, timeout=10.0)
        print(f"Response status: {resp.status_code}")
        if resp.status_code == 200:
            print("[OK] Report endpoint succeeded.")
            print(json.dumps(resp.json(), indent=2))
        else:
            print(f"[!] Report endpoint failed: {resp.text}")
    except Exception as e:
        print(f"[!] Request failed: {e}")

if __name__ == "__main__":
    test_user_report()
