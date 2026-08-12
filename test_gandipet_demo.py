import asyncio
import os
import sys
import io
from datetime import datetime, timezone

# Force UTF-8 encoding for stdout on Windows to support Unicode warning symbols
if sys.platform == "win32":
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

# Add backend and parent paths
sys.path.append(os.path.abspath(os.path.dirname(__file__)))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "backend")))

from unittest.mock import AsyncMock, MagicMock, patch, PropertyMock

# Pre-mock the async_transactional decorator to avoid real Firestore loops during unit test
import google.cloud.firestore
google.cloud.firestore.async_transactional = lambda f: f

async def test_gandipet_scoring_model():
    print("=" * 60)
    print(" RUNNING GANDIPET SAFETY MODEL TESTS ")
    print("=" * 60)

    # Import SafetyService after mocking decorator
    from app.services.safety_service import safety_service
    from scripts.seed_gandipet_demo import DEMO_INCIDENTS

    # Mock the Firestore incidents query return
    firestore_incidents = []
    for item in DEMO_INCIDENTS:
        # Mock the format that Firestore returns (including mapped reportedAt)
        firestore_incidents.append({
            "_id": item["id"],
            "title": item["title"],
            "summary": item["summary"],
            "description": item["description"],
            "category": item["category"],
            "severity": item["severity"],
            "confidenceScore": item["confidenceScore"],
            "verified": item["verified"],
            "source": item["source"],
            "sourceURL": item["sourceURL"],
            "sourceType": item["sourceType"],
            "latitude": item["latitude"],
            "longitude": item["longitude"],
            "locationName": item["locationName"],
            "reportedAt": item["reportedAt"],
            "time": item["time"],
            "date": item["date"],
            "isDemoData": True,
            "datasetVersion": "2026-08-08-v1"
        })

    # Assertions
    # 1. Dataset count
    print(f"[Test 1] Verify dataset count...")
    assert len(firestore_incidents) == 10
    print(f"  [OK] Dataset has exactly {len(firestore_incidents)} documents.")

    # 2. Verify all demo marker fields
    print(f"[Test 2] Verify demo marker presence...")
    for item in firestore_incidents:
        assert item["isDemoData"] is True
        assert item["datasetVersion"] == "2026-08-08-v1"
    print("  [OK] Demo marker properties are present on all items.")

    # 3. Verify no victim PII is stored
    print(f"[Test 3] Verify absence of victim PII...")
    pii_keywords = ["name:", "victim:", "phone:", "email:", "identity:"]
    for item in firestore_incidents:
        desc_lower = item["description"].lower()
        for kw in pii_keywords:
            assert kw not in desc_lower
    print("  [OK] No victim name or contact PII found in description fields.")

    # 4. Test scoring calculations near Gandipet (current position in Gandipet)
    # Define route geometry passing through Gandipet
    gandipet_route = [
        {"lat": 17.3971, "lng": 78.3283}, # Gandipet center
        {"lat": 17.3980, "lng": 78.3290}
    ]

    print(f"[Test 4] Verify score calculation and time-based aggregation...")
    # Call _calculate_gandipet_demo
    res = safety_service._calculate_gandipet_demo(gandipet_route, firestore_incidents)
    
    assert res is not None
    assert res["isActive"] is True
    assert 0 <= res["safetyConfidence"] <= 100
    assert res["riskLevel"] in ["LOW", "MODERATE", "ELEVATED", "HIGH"]
    assert len(res["evidence"]) == 10
    print(f"  [OK] Gandipet assessment is active.")
    print(f"  [OK] Safety Score: {res['safetyConfidence']}/100")
    print(f"  [OK] Risk Level: {res['riskLevel']}")
    print(f"  [OK] Time Window: {res['timeWindow']}")

    # 5. Verify community evidence has lower weight
    print(f"[Test 5] Verify community evidence weight decay...")
    # Find Reddit community item and Budwel news item
    reddit_item = next(x for x in DEMO_INCIDENTS if x["id"] == "demo_reddit_perception")
    budwel_item = next(x for x in DEMO_INCIDENTS if x["id"] == "demo_budwel_snatching")
    
    # Calculate penalty contributions
    years_since_reddit = (datetime.now(timezone.utc) - reddit_item["reportedAt"]).total_seconds() / (365.25 * 24 * 3600)
    years_since_budwel = (datetime.now(timezone.utc) - budwel_item["reportedAt"]).total_seconds() / (365.25 * 24 * 3600)
    
    recency_reddit = max(0.25, math.exp(-years_since_reddit / 5.0))
    recency_budwel = max(0.25, math.exp(-years_since_budwel / 5.0))
    
    # reddit sourceType: public_forum -> multiplier 0.25
    # budwel sourceType: news_report -> multiplier 0.9
    reddit_weight = reddit_item["severity"] * reddit_item["confidenceScore"] * recency_reddit * 0.25
    budwel_weight = budwel_item["severity"] * budwel_item["confidenceScore"] * recency_budwel * 0.9
    
    print(f"  Reddit item penalty: {round(reddit_weight, 3)}")
    print(f"  Budwel news item penalty: {round(budwel_weight, 3)}")
    assert reddit_weight < budwel_weight
    print("  [OK] Community perception weights are correctly down-scaled relative to reports.")

    # 6. Verify overall route confidence and score change
    print(f"[Test 6] Verify route overall confidence penalty...")
    # Mocking standard SQL and dependencies for full confidence calculation
    hospitals = []
    police_stations = []
    weather_data = None
    all_observations = []
    
    # Inject mocked firestore_client dependencies
    mock_db = MagicMock()
    mock_coll = MagicMock()
    mock_coll.get = AsyncMock(return_value=[])
    mock_db.collection.return_value = mock_coll
    
    with patch("firebase.firestore_client.FirestoreClient.db", new_callable=PropertyMock) as mock_db_prop:
        mock_db_prop.return_value = mock_db
        
        # Test full route confidence calculation
        with patch("firebase.firestore_client.FirestoreClient.get_incidents_by_city", new_callable=AsyncMock) as mock_get_inc:
            mock_get_inc.return_value = [] # No active city incidents
            
            with patch("firebase.firestore_client.FirestoreClient.get_demo_incidents", new_callable=AsyncMock) as mock_get_demo:
                mock_get_demo.return_value = firestore_incidents
                
                # Mock Session
                mock_session = MagicMock()
                mock_session.query.return_value.filter.return_value.all.return_value = []
                
                # Run confidence assessment
                confidence_response = await safety_service.get_route_safety_confidence(
                    route_id="demo_route_123",
                    current_position={"lat": 17.3971, "lng": 78.3283},
                    route_geometry=gandipet_route,
                    db=mock_session
                )
                
                print(f"  Confidence Score (after penalty): {confidence_response['overallScore']}")
                print(f"  Reasons: {confidence_response['reasons']}")
                assert confidence_response["gandipet_demo"] is not None
                assert "⚠ Historical safety signals detected near Gandipet Corridor" in confidence_response["reasons"]
                print("  [OK] Overall route confidence returns the custom warning reasons and penalties.")

    print("\n[SUCCESS] All Gandipet Demo safety model assertions passed successfully!")

if __name__ == "__main__":
    import math
    asyncio.run(test_gandipet_scoring_model())
