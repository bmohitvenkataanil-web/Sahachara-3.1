# Database Documentation — Sahachaara 2.0

> Complete reference for Sahachaara 2.0 dual database architecture: Relational SQL (SQLAlchemy with PostgreSQL / SQLite fallback) and Google Cloud Firestore.

---

## 1. Database Overview & Technology Stack

Sahachaara 2.0 uses a hybrid dual-database strategy:

1. **Relational Database (SQLAlchemy ORM)**:
   - **Default Production Engine**: PostgreSQL (`postgresql://...`)
   - **Fallback Development Engine**: SQLite (`sqlite:///sahachaara.db`)
   - **Connection Management**: Implemented in [backend/app/core/database.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/core/database.py). Probes PostgreSQL on application startup with a 2-second connection timeout; automatically falls back to SQLite if PostgreSQL is unreachable.
2. **Document NoSQL Database (Google Cloud Firestore)**:
   - **Client Implementation**: [firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py)
   - **Purpose**: Low-latency, geohashed real-time spatial queries, zone safety index lookups, and cloud function triggers.

---

## 2. Relational SQL Database Schema (SQLAlchemy)

All models inherit from `BaseModel` ([backend/app/models/base.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/base.py)), which provides a String UUID Primary Key (`uuid.uuid4()`) and automated UTC timestamps (`created_at`, `updated_at`).

### Table 1: `road_observations`
- **Source File**: [backend/app/models/observation.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/observation.py)
- **Purpose**: Stores crowdsourced road condition observations submitted by users or double-written from incident ingestion.

| Field Name | Data Type | Key | Nullable | Default | Description |
|---|---|---|---|---|---|
| `id` | String (UUID) | PK | No | `uuid4()` | Unique observation identifier |
| `latitude` | Float | - | No | - | Geographic latitude (-90.0 to 90.0) |
| `longitude` | Float | - | No | - | Geographic longitude (-180.0 to 180.0) |
| `category` | String | - | No | - | Category: `lighting`, `damage`, `flooding`, `accident`, `blocked`, `connectivity`, `isolated`, `other` |
| `severity` | Integer | - | No | - | Severity rating from 1 (minor) to 5 (critical) |
| `description` | String | - | Yes | `None` | Detailed observation notes |
| `timestamp` | DateTime (TZ) | - | No | `utcnow()` | Timestamp when observation occurred |
| `active` | Boolean | - | No | `True` | Active status flag for query filtering |
| `created_at` | DateTime (TZ) | - | No | `now()` | Record creation timestamp |
| `updated_at` | DateTime (TZ) | - | No | `now()` | Record update timestamp |

---

### Table 2: `incidents`
- **Source File**: [backend/app/models/incident.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/incident.py)
- **Purpose**: Primary repository for Hyderabad safety incidents extracted via AI ingestion or verified user reports.

| Field Name | Data Type | Key | Nullable | Default | Description |
|---|---|---|---|---|---|
| `id` | String (UUID) | PK | No | `uuid4()` | Unique incident identifier |
| `headline` | String | - | No | - | Brief title/headline of safety incident |
| `summary` | String | - | Yes | `None` | AI-generated summary of incident |
| `incident_type` | String | - | No | - | Type: `harassment`, `stalking`, `eve_teasing`, `sexual_assault`, `kidnapping`, `molestation`, `trafficking`, `domestic_violence`, `unsafe_area`, `unsafe_road`, `police_advisory`, `suspicious_activity`, `other` |
| `severity` | Integer | - | No | - | Severity score from 1 to 10 |
| `confidence` | Float | - | No | - | Confidence metric from 0.0 to 1.0 |
| `location` | String | - | Yes | `None` | Text location description (e.g. "Jubilee Hills Rd 36") |
| `landmark` | String | - | Yes | `None` | Nearby landmark reference |
| `city` | String | - | No | `"Hyderabad"` | Target city |
| `state` | String | - | No | `"Telangana"` | Target state |
| `country` | String | - | No | `"India"` | Target country |
| `latitude` | Float | - | Yes | `None` | Geocoded latitude |
| `longitude` | Float | - | Yes | `None` | Geocoded longitude |
| `incident_date` | String | - | Yes | `None` | Date string (YYYY-MM-DD) |
| `incident_time` | String | - | Yes | `None` | Time string (HH:MM) |
| `source_name` | String | - | Yes | `None` | Source agency/publisher (e.g. "SHE Teams", "News") |
| `source_url` | String | - | Yes | `None` | Source article URL (used for deduplication) |
| `published_at` | DateTime (TZ) | - | Yes | `None` | Publication timestamp |
| `expiry_days` | Integer | - | No | `30` | Number of days until incident expires |
| `expires_at` | DateTime (TZ) | - | Yes | `None` | Calculated expiration timestamp |
| `keywords` | JSON | - | Yes | `None` | Extracted keyword array |
| `tags` | JSON | - | Yes | `None` | Metadata tag array |
| `ai_processed` | Boolean | - | No | `True` | AI ingestion status flag |
| `location_uncertain` | Boolean | - | No | `False` | True if geocoding confidence was low |
| `active` | Boolean | - | No | `True` | Active status flag |
| `created_at` | DateTime (TZ) | - | No | `now()` | Record creation timestamp |
| `updated_at` | DateTime (TZ) | - | No | `now()` | Record update timestamp |

---

### Table 3: `high_priority_alerts`
- **Source File**: [backend/app/models/alert.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/alert.py)
- **Purpose**: Tracks high-severity safety alerts (severity ≥ 9, confidence ≥ 0.7) requiring immediate notification.

| Field Name | Data Type | Key | Nullable | Default | Description |
|---|---|---|---|---|---|
| `id` | String (UUID) | PK | No | `uuid4()` | Unique alert identifier |
| `incident_id` | String | - | No | - | ID of related Incident |
| `headline` | String | - | No | - | Alert headline string |
| `incident_type` | String | - | No | - | Incident type classification |
| `severity` | Integer | - | No | - | Severity score (9-10) |
| `confidence` | Float | - | No | - | Confidence metric (≥ 0.7) |
| `location` | String | - | Yes | `None` | Location text string |
| `latitude` | Float | - | Yes | `None` | Geocoded latitude |
| `longitude` | Float | - | Yes | `None` | Geocoded longitude |
| `notified` | Boolean | - | No | `False` | Flag indicating whether FCM notification sent |
| `created_at` | DateTime (TZ) | - | No | `now()` | Record creation timestamp |
| `updated_at` | DateTime (TZ) | - | No | `now()` | Record update timestamp |

---

### Table 4: `processing_logs`
- **Source File**: [backend/app/models/processing_log.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/processing_log.py)
- **Purpose**: Audits execution runs of the automated safety news ingestion pipeline.

| Field Name | Data Type | Key | Nullable | Default | Description |
|---|---|---|---|---|---|
| `id` | String (UUID) | PK | No | `uuid4()` | Unique log identifier |
| `started_at` | DateTime (TZ) | - | No | - | Pipeline execution start time |
| `completed_at` | DateTime (TZ) | - | No | - | Pipeline execution completion time |
| `articles_seen` | Integer | - | No | `0` | Count of total articles evaluated |
| `articles_processed` | Integer | - | No | `0` | Count of articles parsed |
| `articles_relevant` | Integer | - | No | `0` | Count of safety-relevant articles |
| `duplicates_skipped` | Integer | - | No | `0` | Count of duplicate articles skipped |
| `geocoding_failures` | Integer | - | No | `0` | Count of geocoding failures |
| `ai_failures` | Integer | - | No | `0` | Count of AI extraction failures |
| `database_failures` | Integer | - | No | `0` | Count of database write failures |
| `incidents_inserted` | Integer | - | No | `0` | Count of newly inserted incidents |
| `created_at` | DateTime (TZ) | - | No | `now()` | Record creation timestamp |
| `updated_at` | DateTime (TZ) | - | No | `now()` | Record update timestamp |

---

## 3. Google Cloud Firestore NoSQL Schema

Document collections stored in Firestore are documented in detail in [firebase/firestore_schema.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_schema.md) and managed via [firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py).

### Collection 1: `safety_incidents`
- **Document Path**: `/safety_incidents/{incidentId}`
- **Purpose**: Real-time store of active safety incidents with spatial geohash indices.
- **Key Fields**:
  - `title` (string), `summary` (string), `category` (string), `severity` (number 1-10)
  - `confidenceScore` (number 0.0-1.0), `verified` (boolean)
  - `latitude` (number), `longitude` (number), `geohash` (string, precision 7)
  - `source` (string), `sourceURL` (string), `reportedAt` (timestamp)

### Collection 2: `user_reports`
- **Document Path**: `/user_reports/{reportId}`
- **Purpose**: Raw crowdsourced road observation reports submitted directly by users.
- **Key Fields**:
  - `latitude` (number), `longitude` (number), `category` (string), `severity` (number 1-5)
  - `description` (string), `userId` (string), `reportedAt` (timestamp)

### Collection 3: `safety_zones`
- **Document Path**: `/safety_zones/{geohash6}`
- **Purpose**: Aggregated safety scores for regional geographic zones (~1.2 km x 0.6 km).
- **Key Fields**:
  - `geohash` (string, precision 6), `safetyScore` (number 0-100), `totalIncidents` (number)
  - `riskLevel` (string: `"low"`, `"medium"`, `"high"`), `lastUpdated` (timestamp)

### Collection 4: `road_segments`
- **Document Path**: `/road_segments/{segmentId}`
- **Purpose**: Granular safety attributes calculated for specific road segments.
- **Key Fields**:
  - `segmentId` (string), `geohash` (string, precision 7), `safetyScore` (number 0-100)
  - `lightingQuality` (string), `incidentCount` (number)

---

## 4. Geohash Spatial Strategy & Precision Matrix

Spatial proximity queries in Firestore utilize string geohashes encoded via the Base32 algorithm ([firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py)):

| Precision Level | Bounding Box Dimensions | Application Usage |
|---|---|---|
| **Precision 5** | ~4.9 km × 4.9 km | Broad regional city queries |
| **Precision 6** | ~1.2 km × 0.6 km | Regional `safety_zones` aggregation |
| **Precision 7** | ~152 m × 152 m | `safety_incidents` & `road_segments` lookups |
| **Precision 9** | ~4.8 m × 4.8 m | Pinpoint exact observation coordinates |

---

## 5. Relationships & Key References

```
[SQL Database]
  Incident (1) ─────────── (0..1) HighPriorityAlert (incident_id)
  Incident (1) ─────────── (0..1) RoadObservation (mapped category)

[Firestore Database]
  user_reports (1) ─────── (1) safety_incidents (auto-approved link)
  safety_incidents (M) ─── (1) safety_zones (grouped by geohash6)
```

---

## 6. Database Migrations & Auto-Patching

- **Startup Creation**: Auto-initialized on startup in `backend/app/main.py` using `Base.metadata.create_all(bind=engine)`.
- **Live Auto-Patching**: Checks SQLite / PostgreSQL compatibility on startup and executes dynamic column addition:
  ```sql
  ALTER TABLE road_observations ADD COLUMN active BOOLEAN DEFAULT 1
  ```

---

## 7. Document Cross-References

- Overall System Overview & Use Cases: [PROJECT_OVERVIEW.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_OVERVIEW.md)
- Complete Directory & File Map: [PROJECT_STRUCTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_STRUCTURE.md)
- Technical Architecture & Data Flows: [ARCHITECTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/ARCHITECTURE.md)
- Complete API Route Catalog: [API_DOCUMENTATION.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/API_DOCUMENTATION.md)
- Environment Setup & Installation Guide: [SETUP.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/SETUP.md)
