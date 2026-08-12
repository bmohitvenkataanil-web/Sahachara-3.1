import asyncio
import os
import sys
from unittest.mock import AsyncMock, MagicMock, patch, PropertyMock

# Pre-mock the async_transactional decorator to be a simple identity wrapper during testing
import google.cloud.firestore
google.cloud.firestore.async_transactional = lambda f: f

# Add path to load firebase.firestore_client
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

async def test_mock_pipeline():
    print("="*60)
    print(" RUNNING STATIC PATH VALIDATION (MOCKED FIRESTORE CLIENT) ")
    print("="*60)
    
    # 1. Mock Firestore database client
    mock_db = MagicMock()
    
    # Mock collection and document references
    mock_coll = MagicMock()
    mock_doc = MagicMock()
    mock_doc.set = AsyncMock(return_value=None)
    mock_doc.get = AsyncMock()
    
    # Configure mock get return values for safety zone update
    mock_snapshot_zone = MagicMock()
    mock_snapshot_zone.exists = False
    mock_doc.get.return_value = mock_snapshot_zone
    
    # Configure collection routing
    mock_db.collection.return_value = mock_coll
    mock_coll.document.return_value = mock_doc
    mock_coll.where.return_value = mock_coll
    mock_coll.limit.return_value = mock_coll
    
    # Mock transaction and batch
    mock_transaction = MagicMock()
    mock_transaction.__aenter__ = AsyncMock(return_value=mock_transaction)
    mock_transaction.__aexit__ = AsyncMock(return_value=None)
    mock_db.transaction.return_value = mock_transaction
    
    mock_batch = MagicMock()
    mock_batch.commit = AsyncMock()
    mock_db.batch.return_value = mock_batch
    
    # Patch FirestoreClient.db to return our mock database
    with patch("firebase.firestore_client.FirestoreClient.db", new_callable=PropertyMock) as mock_db_prop:
        mock_db_prop.return_value = mock_db
        
        from firebase.firestore_client import firestore_client
        
        # Test 1: submit_user_report
        print("[Test 1] Testing submit_user_report...")
        report_data = {
            "latitude": 17.4483,
            "longitude": 78.3741,
            "category": "isolated",
            "severity": 3,
            "description": "Mocked test report",
            "reportedAt": "2026-08-08T07:49:24.238902Z"
        }
        report_id = await firestore_client.submit_user_report(report_data)
        print(f"  Generated report ID: {report_id}")
        assert report_id.startswith("ur_")
        
        # Test 2: create_incident
        print("[Test 2] Testing create_incident...")
        incident_data = {
            "title": "Mock Incident",
            "latitude": 17.4483,
            "longitude": 78.3741,
            "category": "isolated",
            "severity": 6,
            "reportedAt": "2026-08-08T07:49:24.238902Z"
        }
        incident_id = await firestore_client.create_incident(incident_data)
        print(f"  Generated incident ID: {incident_id}")
        assert incident_id.startswith("inc_")
        
        # Test 3: update_safety_zone
        print("[Test 3] Testing update_safety_zone...")
        # Since update_safety_zone uses async transactional decorator, let's test execution
        await firestore_client.update_safety_zone(incident_data)
        print("  update_safety_zone executed successfully.")
        
        # Test 4: update_nearby_road_scores
        print("[Test 4] Testing update_nearby_road_scores...")
        # Setup mock road query return docs
        mock_road_doc = MagicMock()
        mock_road_doc.to_dict.return_value = {
            "recentIncidents": 1,
            "averageSafetyScore": 85,
            "womenSafetyScore": 80,
            "nightSafetyScore": 75,
            "geohash": "tgf12x3"
        }
        mock_road_doc.reference = MagicMock()
        
        mock_query_docs = [mock_road_doc]
        mock_coll.get = AsyncMock(return_value=mock_query_docs)
        
        await firestore_client.update_nearby_road_scores(incident_data)
        print("  update_nearby_road_scores executed successfully.")
        
        print("\n[SUCCESS] All mock path validations passed successfully!")

if __name__ == "__main__":
    asyncio.run(test_mock_pipeline())
