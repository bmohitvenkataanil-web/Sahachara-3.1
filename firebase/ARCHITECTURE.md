# Sahachaara — Firestore Architecture & Best Practices

> Production architecture guide for the AI-powered women's safety platform.

---

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Data Flow Pipeline](#data-flow-pipeline)
3. [Geohashing Strategy](#geohashing-strategy)
4. [Scalability Recommendations](#scalability-recommendations)
5. [Data Lifecycle & Retention](#data-lifecycle--retention)
6. [Read/Write Optimization](#readwrite-optimization)
7. [Cost Estimation](#cost-estimation)
8. [Migration Path](#migration-path)
9. [Monitoring & Alerts](#monitoring--alerts)

---

## System Architecture

```mermaid
graph TB
    subgraph Data Sources
        RSS[RSS News Feeds]
        POL[Police Alerts API]
        GOV[Government Advisories]
        SHE[SHE Team Reports]
        IOT[IoT Sensors]
        USR[User Reports]
    end

    subgraph AI Processing Pipeline
        N8N[n8n Automation]
        GEM[Gemini AI Model]
        DUP[Duplicate Detector]
    end

    subgraph Firebase
        FS[(Firestore Database)]
        CF[Cloud Functions]
        FCM[Firebase Cloud Messaging]
        AUTH[Firebase Auth]
        STOR[Cloud Storage]
    end

    subgraph Backend
        API[FastAPI Backend]
        CACHE[Server Cache]
        PY[Firestore Client]
    end

    subgraph Frontend
        NEXT[Next.js App]
        MAP[Map Visualization]
        HEAT[Heatmap Layer]
    end

    RSS --> N8N
    POL --> N8N
    GOV --> N8N
    SHE --> N8N
    IOT --> N8N
    N8N --> GEM
    GEM --> DUP
    DUP --> FS

    USR --> AUTH
    AUTH --> FS

    FS --> CF
    CF --> FS
    CF --> FCM
    FCM --> NEXT

    API --> PY
    PY --> FS
    API --> CACHE
    API --> NEXT

    FS --> MAP
    FS --> HEAT
```

### Component Responsibilities

| Component | Role |
|-----------|------|
| **n8n** | Orchestrates data collection from RSS feeds, police APIs, government advisories |
| **Gemini AI** | Extracts structured incident data from raw text (category, severity, location, entities) |
| **Firestore** | Primary document store for all platform data |
| **Cloud Functions** | Reactive event processing (zone updates, notifications, analytics) |
| **FastAPI Backend** | Application logic, route computation, safety scoring |
| **Firestore Client** | Python async adapter between FastAPI and Firestore |

---

## Data Flow Pipeline

```mermaid
sequenceDiagram
    participant RSS as RSS Feed
    participant N8N as n8n
    participant DUP as detectDuplicate
    participant AI as Gemini AI
    participant FS as Firestore
    participant CF as Cloud Functions
    participant USR as Users

    RSS->>N8N: New article detected
    N8N->>DUP: Check duplicate (callable)
    DUP->>FS: Query rss_logs + incidents
    DUP-->>N8N: isDuplicate: false

    N8N->>AI: Extract incident data
    AI-->>N8N: Structured extraction

    N8N->>FS: Write to ai_processed
    N8N->>FS: Write to rss_logs
    N8N->>FS: Write to incidents

    FS->>CF: onIncidentCreated trigger
    CF->>FS: Update safety_zones
    CF->>FS: Update road_scores
    CF->>CF: Check duplicate
    CF->>USR: FCM notification (if severity ≥ 7)
```

### Incident Lifecycle States

```
Raw Input → AI Processing → Staging (ai_processed) → Insertion (incidents)
                                                          │
                                                    ┌─────┴─────┐
                                                    │           │
                                              Verified    Unverified
                                                    │           │
                                              Active        Pending
                                                    │           │
                                              ┌─────┴─────┐    │
                                              │           │    │
                                          Archived    Expired  Rejected
```

---

## Geohashing Strategy

### What is Geohashing?

Geohash encodes a latitude/longitude pair into a short alphanumeric string. Adjacent locations share common prefixes, enabling efficient range queries in Firestore without full-text spatial indexing.

### Precision Levels

| Precision | Cell Size | Use Case |
|-----------|----------|----------|
| 4 | ~39km × 20km | City-level aggregation |
| 5 | ~5km × 5km | Heatmap grid, wide-area search |
| 6 | ~1.2km × 600m | Safety zone grid, notification radius, nearby search |
| 7 | ~150m × 150m | Road segment indexing |
| 8 | ~38m × 19m | Precise location matching |
| 9 | ~5m × 5m | Incident storage (exact location) |

### Nearby Search Algorithm

```
Input: (latitude, longitude, radius_km)

1. Determine precision from radius:
   - radius ≤ 500m  → precision 7
   - radius ≤ 2km   → precision 6
   - radius ≤ 10km  → precision 5
   - radius > 10km  → precision 4

2. Encode center point to geohash at chosen precision

3. Get 8 neighboring geohash cells

4. For each of 9 cells (center + 8 neighbors):
   - Query: geohash >= cell AND geohash < cell + '\uf8ff'
   - This matches all documents whose geohash starts with the cell prefix

5. Post-filter results by exact haversine distance ≤ radius_km

6. Sort by distance, deduplicate, return top N
```

### Why This Approach?

| Alternative | Problem |
|------------|---------|
| GeoFirestore library | Abandoned, doesn't support Firestore v2 APIs |
| Two separate lat/lng queries | Firestore doesn't support compound inequality on two different fields |
| GeoPoint field type | No native spatial query support in Firestore |
| **Geohash prefix + neighbor expansion** | **✅ Works with native Firestore range queries, scales to millions of documents** |

### Edge Case: Boundary Issues

Geohash cells have an inherent boundary problem — two points very close together can have completely different geohash prefixes if they're on opposite sides of a cell boundary. The **neighbor expansion** (querying 9 cells instead of 1) eliminates this issue for all practical purposes.

---

## Scalability Recommendations

### Document Size Limits

Firestore limits each document to **1 MiB**. For Sahachaara:

| Collection | Avg Doc Size | Risk |
|-----------|-------------|------|
| `incidents` | ~2 KB | ✅ Safe |
| `safety_zones` | ~1.5 KB | ✅ Safe |
| `road_scores` | ~1 KB | ✅ Safe |
| `ai_processed` | ~5 KB (includes raw input) | ✅ Safe |
| `analytics` | ~3 KB | ✅ Safe, use subcollections for city breakdown |
| `route_history` | ~1 KB | ✅ Safe (polyline is encoded string) |

### Write Rate Limits

Firestore sustains **10,000 writes/second** per database. For Sahachaara at scale:

| Scenario | Est. Writes/sec | Approach |
|----------|----------------|----------|
| Normal operations | ~50/s | ✅ Well within limits |
| RSS batch processing | ~200/s | ✅ Safe with batched writes |
| Peak (breaking news + users) | ~1,000/s | ✅ Safe |
| Extreme scale (100 cities) | ~5,000/s | ⚠️ Use distributed counters |

### Distributed Counters for Hot Documents

If `safety_zones` receive too many concurrent writes (>1/sec to the same zone), implement distributed counters:

```javascript
// Instead of updating one document:
// zone_tdr8fb.incidentCount += 1

// Use N shards:
// zone_tdr8fb/shards/0.count += 1  (randomly chosen shard)
// zone_tdr8fb/shards/1.count += 1
// ...
// zone_tdr8fb/shards/9.count += 1

// Read: Sum all shards
const shards = await zoneRef.collection('shards').get();
const totalCount = shards.docs.reduce((sum, doc) => sum + doc.data().count, 0);
```

**Recommendation:** Only implement if a single zone receives >1 write/second consistently. For most cities, the trigger-based update pattern is sufficient.

### Collection Group Queries

For cross-collection queries (e.g., "all media across all incidents"), use **collection group indexes**. Already configured in `firestore.indexes.json` for `geohash` field.

### Pagination Strategy

For large result sets, always use cursor-based pagination:

```python
# First page
query = db.collection('incidents') \
    .where('city', '==', 'Hyderabad') \
    .order_by('reportedAt', direction='DESCENDING') \
    .limit(25)

# Subsequent pages
query = db.collection('incidents') \
    .where('city', '==', 'Hyderabad') \
    .order_by('reportedAt', direction='DESCENDING') \
    .start_after(last_doc) \
    .limit(25)
```

**Never use offset-based pagination** — Firestore still reads (and charges for) all skipped documents.

---

## Data Lifecycle & Retention

### Retention Periods

| Collection | Retention | Strategy |
|-----------|-----------|----------|
| `incidents` | 30 days (normal), 90 days (severity ≥ 7) | TTL via `expiresAt` + Cloud Function cleanup |
| `safety_zones` | Permanent | Continuously updated; zones without recent incidents decay toward neutral |
| `road_scores` | Permanent | Recalculated every 2 hours |
| `police_updates` | Until `expiresAt` or manually deactivated | `active` flag toggled by admins |
| `emergency_services` | Permanent | Periodically re-verified |
| `rss_logs` | 90 days | Cleanup in `expireOldIncidents` function |
| `ai_processed` | 90 days | TTL via `expiresAt` |
| `user_reports` | 180 days | Longer retention for community trust |
| `route_history` | 365 days | User data retention policy |
| `analytics` | Permanent | Aggregated data, small footprint |
| `system_config` | Permanent | Versioned configuration |

### Archival Strategy

For incidents that exceed their TTL but have historical value:

```
Active Firestore → Cloud Function (expiry) → BigQuery Export (cold storage)
```

1. **Cloud Function** detects expired documents every 6 hours
2. **Before deletion**, exports to BigQuery via streaming insert
3. **BigQuery** serves as the long-term analytics warehouse
4. Cost: ~$0.01/GB/month vs Firestore's ~$0.18/GB/month

### TTL Field Convention

All time-limited documents use `expiresAt` (Timestamp type):

```python
# Normal incident: 30-day TTL
expires_at = datetime.now(timezone.utc) + timedelta(days=30)

# High-severity incident: 90-day TTL
expires_at = datetime.now(timezone.utc) + timedelta(days=90)

# AI processed staging: 90-day TTL
expires_at = datetime.now(timezone.utc) + timedelta(days=90)
```

> **Note:** Firestore has a native TTL feature (automatic document deletion). Enable it on the `expiresAt` field in the Firebase console for fully automated cleanup without Cloud Functions.

---

## Read/Write Optimization

### Read Optimizations

| Pattern | Implementation |
|---------|---------------|
| **Geohash prefix queries** | Single index scan instead of two-field inequality |
| **Projection queries** | Select only needed fields for heatmap (`latitude`, `longitude`, `severity`) |
| **Document caching** | Firestore SDK caches reads by default; leverage for `system_config` |
| **Batched reads** | Use `getAll()` for known document IDs instead of individual `get()` calls |
| **Composite indexes** | Pre-built for all common query patterns (20 indexes defined) |
| **Denormalization** | `topCategories` embedded in `safety_zones` to avoid aggregation queries |

### Write Optimizations

| Pattern | Implementation |
|---------|---------------|
| **Batched writes** | Group related updates (up to 500 ops per batch) |
| **Transactions** | Used for safety zone updates (read-modify-write) |
| **Async processing** | Heavy computation in Cloud Functions, not on write path |
| **Write coalescing** | `recalculateRoadScores` batches updates every 2 hours |
| **Idempotent operations** | RSS dedup prevents duplicate writes |

### Denormalization Patterns

Firestore favors **reads over writes**. Key denormalizations in this schema:

1. **`incidents.city`** — Denormalized from geocoding; avoids join with zones
2. **`safety_zones.topCategories`** — Embedded array; avoids aggregation query
3. **`road_scores.recentIncidents` (count)** — Denormalized counter; avoids count query
4. **`user_reports.upvoteCount`** — Denormalized from `votes` subcollection

### Query Patterns & Matching Indexes

| Query Pattern | Index Used |
|--------------|-----------|
| Nearby incidents by severity | `geohash ASC, severity DESC` |
| City dashboard by category | `city ASC, category ASC, reportedAt DESC` |
| Recent nearby incidents | `geohash ASC, reportedAt DESC` |
| City alerts by urgency | `city ASC, severity DESC, reportedAt DESC` |
| Source-filtered verified | `sourceType ASC, verified ASC, reportedAt DESC` |
| Unsafe zones in city | `city ASC, womenSafetyScore ASC` |
| User route history | `userId ASC, timestamp DESC` |
| Approved nearby reports | `geohash ASC, moderationStatus ASC, createdAt DESC` |
| Police updates by city | `city ASC, publishedAt DESC` |

---

## Cost Estimation

### Firestore Pricing (asia-south1 region)

| Operation | Free Tier | Beyond Free |
|-----------|----------|-------------|
| Reads | 50K/day | $0.036/100K |
| Writes | 20K/day | $0.108/100K |
| Deletes | 20K/day | $0.012/100K |
| Storage | 1 GiB | $0.108/GiB/month |

### Estimated Monthly Cost at Scale

| Scenario | Incidents | Daily Reads | Daily Writes | Est. Cost/Month |
|----------|----------|-------------|-------------|-----------------|
| **Prototype** (1 city) | ~1K | ~50K | ~5K | **Free tier** |
| **Pilot** (5 cities) | ~50K | ~500K | ~50K | **~$15** |
| **Production** (20 cities) | ~500K | ~5M | ~200K | **~$120** |
| **Scale** (50+ cities) | ~2M | ~20M | ~1M | **~$500** |

### Cost Optimization Tips

1. **Use projections** — Only fetch fields you need (reduces bandwidth)
2. **Cache `system_config`** — Read once per backend startup, not per request
3. **Batch TTL cleanup** — Delete in batches of 200, not individually
4. **Use `limit()`** — Always limit query results
5. **Avoid `!=` queries** — They execute as two separate queries
6. **Monitor with Usage tab** — Firebase console shows real-time read/write counts

---

## Migration Path

### From Current SQLAlchemy/SQLite to Firestore

The current codebase uses SQLAlchemy with `RoadObservation` model. Migration strategy:

#### Phase 1: Parallel Operation (Current Sprint)
- Keep existing SQLAlchemy for `road_observations`
- Add Firestore for new collections (`incidents`, `safety_zones`, etc.)
- Both systems operate independently

#### Phase 2: Integration
- Import existing `road_observations` into Firestore `user_reports`
- Update `safety_service.py` to read from Firestore instead of SQLAlchemy
- Add Firestore-based incident data to route safety scoring

#### Phase 3: Full Migration
- Remove SQLAlchemy dependency for safety data
- Keep SQLAlchemy only for user sessions/auth if needed
- Firestore becomes the single source of truth

### Migration Script Outline

```python
# migration/migrate_observations.py
from app.core.database import SessionLocal
from app.models.observation import RoadObservation
from firebase.firestore_client import firestore_client

async def migrate():
    db = SessionLocal()
    observations = db.query(RoadObservation).all()

    for obs in observations:
        await firestore_client.submit_user_report({
            "userId": "migrated_legacy",
            "category": obs.category,
            "severity": min(obs.severity * 2, 10),  # Scale 1-5 → 1-10
            "description": obs.description or "",
            "latitude": obs.latitude,
            "longitude": obs.longitude,
            "anonymous": True,
        })
    
    db.close()
```

---

## Monitoring & Alerts

### Recommended Monitoring

| Metric | Alert Threshold | Action |
|--------|----------------|--------|
| Firestore read rate | >80% of quota | Scale up or optimize queries |
| Cloud Function error rate | >5% over 1 hour | Investigate function logs |
| Incident ingestion rate | <10/hour during active hours | Check n8n pipeline health |
| Safety zone update latency | >30 seconds | Check Cloud Function cold starts |
| FCM delivery rate | <90% | Check topic subscriptions |
| Duplicate detection rate | >30% of new incidents | Tune similarity threshold |

### Logging Strategy

```
Cloud Functions → Cloud Logging → Log-based Alerts
                                        │
                                        ├── Slack notifications
                                        ├── Email alerts
                                        └── PagerDuty (critical)
```

### Health Check Endpoint

Add to the existing FastAPI backend:

```python
@app.get("/health/firestore")
async def firestore_health():
    try:
        from firebase.firestore_client import firestore_client
        config = await firestore_client.get_routing_weights()
        return {"status": "healthy", "config_version": config.get("version")}
    except Exception as e:
        return {"status": "unhealthy", "error": str(e)}
```

---

## Security Considerations

### Service Account Separation

| Service | Account | Permissions |
|---------|---------|-------------|
| n8n automation | `n8n-sa@project.iam.gserviceaccount.com` | Custom claim: `role: "ai_service"` |
| FastAPI backend | `backend-sa@project.iam.gserviceaccount.com` | Firebase Admin SDK (full access) |
| Frontend users | Firebase Auth UIDs | Limited by security rules |
| Admin dashboard | Firebase Auth + custom claim | `role: "admin"` |

### Custom Claims Setup

```javascript
// Set via Firebase Admin SDK (run once per user)
const admin = require('firebase-admin');

// For n8n service account
await admin.auth().setCustomUserClaims('n8n_service_uid', { role: 'ai_service' });

// For admin users
await admin.auth().setCustomUserClaims('admin_user_uid', { role: 'admin' });
```

### Data Anonymization

- User reports are anonymous by default (`anonymous: true`)
- `userId` is the Firebase Auth UID, not PII
- Route history is private to the user (security rules enforce this)
- No PII stored in incidents (extracted by AI, not user-provided)

---

## Quick Reference

### File Inventory

| File | Purpose |
|------|---------|
| [`firebase.json`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/firebase.json) | Firebase project configuration |
| [`.firebaserc`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/.firebaserc) | Project alias |
| [`firestore.rules`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/firestore.rules) | Security rules (195 lines) |
| [`firestore.indexes.json`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/firestore.indexes.json) | 20 composite indexes + 2 field overrides |
| [`firestore_schema.md`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/firestore_schema.md) | Complete schema documentation |
| [`functions/index.js`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/functions/index.js) | 6 Cloud Functions (~550 lines) |
| [`functions/package.json`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/functions/package.json) | Function dependencies |
| [`seed_data.json`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/seed_data.json) | Example documents for all collections |
| [`firestore_client.py`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/firestore_client.py) | Python async integration (~550 lines) |
| [`ARCHITECTURE.md`](file:///d:/Hackathon%20-%20Copy%20(2)/Sahachaara/firebase/ARCHITECTURE.md) | This document |

### Deployment Commands

```bash
# Deploy security rules
firebase deploy --only firestore:rules

# Deploy indexes
firebase deploy --only firestore:indexes

# Deploy Cloud Functions
cd functions && npm install && cd ..
firebase deploy --only functions

# Deploy everything
firebase deploy

# Run emulator for local development
firebase emulators:start

# Seed the emulator with test data
node scripts/seed_emulator.js
```
