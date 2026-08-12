import os
import sys
from datetime import datetime, timezone

# Add backend to path to import firestore_client
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../")))
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend")))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), "../backend/.env"))

from firebase.firestore_client import firestore_client, encode_geohash, PRECISION

# Gandipet static demo dataset
DEMO_INCIDENTS = [
    {
        "id": "demo_budwel_snatching",
        "title": "Budwel Bus Stop Chain Snatching (Historical)",
        "summary": "A woman reported that two men snatched her gold mangalsutra while waiting at Budwel Bus Stop.",
        "description": "A woman from Sai Baba Colony, Kismathpur, Gandipet reported that two men snatched her gold mangalsutra while she waited at Budwel Bus Stop. The offenders fled into bushes near Horticulture University.",
        "category": "chain_snatching",
        "severity": 4,
        "confidenceScore": 0.95,
        "verified": True,
        "source": "Siasat / Hyderabad Mail / Times of India",
        "sourceURL": "https://timesofindia.indiatimes.com/city/hyderabad/hyderabad-police-arrest-two-farmers-chain-snatchings/articleshow/111972907.cms",
        "sourceType": "news_report",
        "latitude": 17.3331,
        "longitude": 78.4061,
        "locationName": "Budwel Bus Stop, Rajendranagar",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2024, 7, 16, 19, 10, tzinfo=timezone.utc),
        "tags": ["chain_snatching", "evening", "bus_stop", "gandipet_demo"],
        "victimContext": "woman travelling/waiting alone",
        "time": "19:10",
        "date": "2024-07-16"
    },
    {
        "id": "demo_gandipet_snatching",
        "title": "Gandipet Pedestrian Chain Snatching (Historical)",
        "summary": "A woman pedestrian was reportedly followed and had her gold chain snatched near Gandipet.",
        "description": "A woman pedestrian was reportedly followed and had her gold chain snatched. She suffered injuries and police examined nearby surveillance footage.",
        "category": "chain_snatching",
        "severity": 4,
        "confidenceScore": 0.90,
        "verified": True,
        "source": "Telangana Today",
        "sourceURL": "https://telanganatoday.com/hyderabad-chain-snatchers-target-pedestrian-at-gandipet",
        "sourceType": "news_report",
        "latitude": 17.3971,
        "longitude": 78.3283,
        "locationName": "Gandipet, Narsingi police limits",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2025, 2, 5, 12, 0, tzinfo=timezone.utc),
        "tags": ["chain_snatching", "pedestrian", "gandipet_demo"],
        "victimContext": "woman pedestrian walking alone",
        "time": "UNKNOWN",
        "date": "2025-02-05"
    },
    {
        "id": "demo_kismatpur_assault",
        "title": "Kismatpur Abduction and Robbery (Historical)",
        "summary": "A woman walking home after work was reportedly abducted, sexually assaulted and robbed near Kismatpur.",
        "description": "A woman was reportedly abducted and sexually assaulted at a desolate location in Kismatpur, robbed of jewellery, and later dumped near Gandipet.",
        "category": "kidnapping_sexual_assault_robbery",
        "severity": 5,
        "confidenceScore": 0.92,
        "verified": True,
        "source": "Times of India",
        "sourceURL": "https://timesofindia.indiatimes.com/city/hyderabad/woman-abducted-raped-robbed-in-car-2-held-in-hyderabad/articleshow/98074942.cms",
        "sourceType": "news_report",
        "latitude": 17.3486,
        "longitude": 78.3752,
        "locationName": "Kismatpur / road near Gandipet",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2023, 2, 18, 20, 0, tzinfo=timezone.utc),
        "tags": ["sexual_assault", "robbery", "night", "gandipet_demo"],
        "victimContext": "woman walking home after work",
        "time": "evening/night",
        "date": "2023-02-18"
    },
    {
        "id": "demo_kismatpur_bridge",
        "title": "Kismatpur Bridge Secluded Location Case (Historical)",
        "summary": "Police-linked reports of gang rape and murder under Kismatpur Bridge.",
        "description": "Police-linked reports said a woman was taken to a secluded location under Kismatpur Bridge, sexually assaulted and killed. CCTV footage was used in the investigation and suspects were arrested.",
        "category": "kidnapping_sexual_assault_murder",
        "severity": 5,
        "confidenceScore": 0.95,
        "verified": True,
        "source": "Telangana Today / The Hans India / Siasat",
        "sourceURL": "https://telanganatoday.com/hyderabad-three-arrested-for-kidnapping-gang-rape-and-murder-of-woman-in-kismatpur",
        "sourceType": "police_attributed_news_report",
        "latitude": 17.3512,
        "longitude": 78.3789,
        "locationName": "Kismatpur Bridge, Rajendranagar",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2025, 9, 14, 22, 0, tzinfo=timezone.utc),
        "tags": ["sexual_assault", "homicide", "night", "bridge", "gandipet_demo"],
        "victimContext": "woman",
        "time": "night",
        "date": "2025-09-14"
    },
    {
        "id": "demo_gandipet_bullet",
        "title": "Gandipet Residential Area Bullet Injury (Historical)",
        "summary": "A woman reported being hit by a stray bullet in her residential area leg injury.",
        "description": "A 34-year-old woman reported being injured in the leg by a bullet while washing clothes at home. A case was registered at Narsingi Police Station.",
        "category": "firearm_injury",
        "severity": 3,
        "confidenceScore": 0.90,
        "verified": True,
        "source": "NDTV / The Hans India",
        "sourceURL": "https://www.ndtv.com/india-news/woman-hit-by-bullet-as-she-was-washing-clothes-at-hyderabad-home-6225551",
        "sourceType": "police_attributed_news_report",
        "latitude": 17.3980,
        "longitude": 78.3290,
        "locationName": "Gandipet residential area",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2024, 7, 30, 11, 30, tzinfo=timezone.utc),
        "tags": ["firearm", "stray_bullet", "daytime", "gandipet_demo"],
        "victimContext": "woman at home",
        "time": "11:30",
        "date": "2024-07-30"
    },
    {
        "id": "demo_khanapur_farmhouse",
        "title": "Khanapur Farmhouse Assault (Historical)",
        "summary": "Robbery and sexual assault at a farmhouse in Khanapur vicinity.",
        "description": "A reported farmhouse break-in in Khanapur/Gandipet area in which a minor girl was sexually assaulted after intruders entered at approximately 2:45 AM.",
        "category": "sexual_assault_robbery",
        "severity": 5,
        "confidenceScore": 0.90,
        "verified": True,
        "source": "The New Indian Express",
        "sourceURL": "https://www.newindianexpress.com/cities/hyderabad/2016/May/25/robbers-rape-minor-girl-at-gandipet-farmhouse-held-while-selling-macbook-907711.html",
        "sourceType": "news_report",
        "latitude": 17.3872,
        "longitude": 78.3094,
        "locationName": "Khanapur farmhouse area",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2016, 5, 14, 2, 45, tzinfo=timezone.utc),
        "tags": ["farmhouse", "sexual_assault", "night", "gandipet_demo"],
        "victimContext": "minor girl at farmhouse",
        "time": "02:45",
        "date": "2016-05-14"
    },
    {
        "id": "demo_vif_college",
        "title": "VIF College Road Burning Body Found (Historical)",
        "summary": "Police found a burning body of a young woman on VIF Engineering College road.",
        "description": "Police reportedly found a burning woman's body in bushes near VIF Engineering College road around 1 AM. Police suspected the body may have been brought there after a murder elsewhere.",
        "category": "suspected_murder_body_found",
        "severity": 5,
        "confidenceScore": 0.85,
        "verified": True,
        "source": "Times of India",
        "sourceURL": "https://timesofindia.indiatimes.com/city/hyderabad/cops-stumble-on-burning-womans-body/articleshow/19503106.cms",
        "sourceType": "news_report",
        "latitude": 17.3842,
        "longitude": 78.3248,
        "locationName": "VIF Engineering College road",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2013, 4, 10, 1, 0, tzinfo=timezone.utc),
        "tags": ["homicide", "body_found", "night", "gandipet_demo"],
        "victimContext": "young woman",
        "time": "approximately 01:00",
        "date": "2013-04-10",
        "body_found_at_location": True,
        "murder_location_confirmed": False
    },
    {
        "id": "demo_gandipet_lake",
        "title": "Gandipet Lake Suspected Drowning Murder (Historical)",
        "summary": "Boyfriend held after a young woman's drowning death at Gandipet Lake.",
        "description": "Police suspected that a young woman's drowning at Gandipet Lake was a murder. Reports placed her meeting at the lake around 7 PM and witnesses reported seeing her fall into the water around 8 PM.",
        "category": "suspected_murder",
        "severity": 5,
        "confidenceScore": 0.85,
        "verified": True,
        "source": "Times of India",
        "sourceURL": "https://timesofindia.indiatimes.com/city/hyderabad/boyfriend-held-for-girls-death/articleshow/8794053.cms",
        "sourceType": "news_report",
        "latitude": 17.3900,
        "longitude": 78.3250,
        "locationName": "Gandipet Lake",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2011, 6, 7, 20, 0, tzinfo=timezone.utc),
        "tags": ["lake", "homicide", "drowning", "evening", "gandipet_demo"],
        "victimContext": "young woman",
        "time": "approximately 19:00-20:00",
        "date": "2011-06-07"
    },
    {
        "id": "demo_reddit_perception",
        "title": "Reddit Safety Perception (Community Signal)",
        "summary": "Reddit discussion on safety of Gandipet Lake for two women traveling together.",
        "description": "A public discussion asking whether Gandipet Lake was safe for two women received mixed responses. Some commenters described it as family-friendly and generally safe, while another mentioned possible unwanted attention.",
        "category": "community_safety_perception",
        "severity": 1,
        "confidenceScore": 0.35,
        "verified": True,
        "source": "Reddit r/hyderabad",
        "sourceURL": "https://www.reddit.com/r/hyderabad/comments/1hhu4vp",
        "sourceType": "public_forum",
        "latitude": 17.3900,
        "longitude": 78.3250,
        "locationName": "Gandipet Lake / park",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2024, 12, 19, 12, 0, tzinfo=timezone.utc),
        "tags": ["perception", "reddit", "community_signal"],
        "time": "UNKNOWN",
        "date": "2024-12-19"
    },
    {
        "id": "demo_tripadvisor_lighting",
        "title": "Tripadvisor Review: Low Lighting Perception (Community Signal)",
        "summary": "Visitor review describing limited transport and lighting after 7 PM.",
        "description": "A public visitor review described the lake area as becoming less comfortable after about 7 PM, citing few street lights and limited transport.",
        "category": "low_lighting_low_activity_perception",
        "severity": 2,
        "confidenceScore": 0.25,
        "verified": True,
        "source": "Tripadvisor",
        "sourceURL": "https://www.tripadvisor.com/Attraction_Review-g297586-d2357953-Reviews-Gandipet_Lake-Hyderabad_Hyderabad_Hyderabad_District_Telangana.html",
        "sourceType": "public_review",
        "latitude": 17.3910,
        "longitude": 78.3260,
        "locationName": "Gandipet Lake vicinity",
        "city": "Hyderabad",
        "state": "Telangana",
        "country": "IN",
        "reportedAt": datetime(2014, 4, 13, 19, 0, tzinfo=timezone.utc),
        "tags": ["perception", "lighting", "transport", "community_signal"],
        "time": "after approximately 19:00",
        "date": "2014-04-13"
    }
]

async def seed_demo():
    print("=" * 60)
    print(" SEEDING GANDIPET SAFETY INTELLIGENCE DATASET ")
    print("=" * 60)

    try:
        # Get DB client (this triggers lazy initialization)
        db = firestore_client.db
        print(f"[OK] Firestore initialized successfully. Project: {db.project}")
    except Exception as e:
        print(f"[FAIL] Could not initialize Firestore Client: {e}")
        print("Please check your FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS variables.")
        return

    # Seed incidents
    for item in DEMO_INCIDENTS:
        doc_id = item["id"]
        lat = item["latitude"]
        lon = item["longitude"]
        incident_geohash = encode_geohash(lat, lon, PRECISION["incident"])

        doc_payload = {
            "incidentId": doc_id,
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
            "latitude": lat,
            "longitude": lon,
            "geohash": incident_geohash,
            "locationName": item["locationName"],
            "city": item["city"],
            "state": item["state"],
            "country": item["country"],
            "reportedAt": item["reportedAt"],
            "createdAt": datetime.now(timezone.utc),
            "expiresAt": None,
            "tags": item["tags"],
            "victimContext": item["victimContext"] if "victimContext" in item else None,
            "time": item["time"],
            "date": item["date"],
            "isDemoData": True,
            "datasetVersion": "2026-08-08-v1",
            "region": "Gandipet"
        }

        # Include specific markers for VIF College Body Found
        if "body_found_at_location" in item:
            doc_payload["body_found_at_location"] = item["body_found_at_location"]
        if "murder_location_confirmed" in item:
            doc_payload["murder_location_confirmed"] = item["murder_location_confirmed"]

        try:
            doc_ref = db.collection("incidents").document(doc_id)
            await doc_ref.set(doc_payload, merge=True)
            print(f"[+] Seeded incident: incidents/{doc_id} (geohash: {incident_geohash})")
        except Exception as e:
            print(f"[FAIL] Error seeding incident {doc_id}: {e}")

    # Seed Gandipet Safety Zone
    gandipet_lat = 17.3971
    gandipet_lon = 78.3283
    zone_geohash = encode_geohash(gandipet_lat, gandipet_lon, PRECISION["zone"]) # precision 6 (e.g. tgf12x)
    zone_id = f"zone_{zone_geohash}"

    zone_payload = {
        "zoneId": zone_id,
        "geohash": zone_geohash,
        "centerLatitude": gandipet_lat,
        "centerLongitude": gandipet_lon,
        "radius": 1500,
        "city": "Hyderabad",
        "state": "Telangana",
        "incidentCount": 8,
        "incidentCount7d": 0,
        "incidentCount30d": 0,
        "womenSafetyScore": 45,
        "crimeDensity": 1.13, # 8 incidents in 7.07 sq km (1.5km radius)
        "lightingScore": 40,
        "cctvCoverage": 25,
        "policePresence": 50,
        "safeCorridor": False,
        "topCategories": [
            {"category": "chain_snatching", "count": 2},
            {"category": "suspected_murder", "count": 2},
            {"category": "sexual_assault_robbery", "count": 2}
        ],
        "lastUpdated": datetime.now(timezone.utc),
        "isDemoData": True,
        "datasetVersion": "2026-08-08-v1",
        "region": "Gandipet"
    }

    try:
        zone_ref = db.collection("safety_zones").document(zone_id)
        await zone_ref.set(zone_payload, merge=True)
        print(f"[+] Seeded safety zone: safety_zones/{zone_id} (geohash: {zone_geohash})")
    except Exception as e:
        print(f"[FAIL] Error seeding safety zone {zone_id}: {e}")

    print("=" * 60)
    print(" VERIFYING SEEDED INCIDENTS ")
    print("=" * 60)
    try:
        docs = await db.collection("incidents").where("isDemoData", "==", True).get()
        print(f"[OK] Verification succeeded! Found {len(docs)} demo documents in incidents collection.")
    except Exception as e:
        print(f"[FAIL] Verification query failed: {e}")

if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_demo())
