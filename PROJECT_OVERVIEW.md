# Project Overview — Sahachaara 2.0

> **Sahachaara 2.0** — AI-Powered Safe Travel Companion & Real-Time Safety Intelligence Platform.

---

## 1. Project Identity & Purpose

- **Project Name**: Sahachaara 2.0 (also referenced as Sahachara / Vortex)
- **Repository Domain**: Hyderabad & Telangana South-Central Region Safety & Navigation
- **Primary Goal**: Provide women, daily commuters, and travelers in Hyderabad and Telangana with real-time safety intelligence, safe route navigation, crowdsourced safety incident reporting, emergency POI tracking, and an interactive AI travel companion.

### Problem Solved
Traditional navigation systems optimize exclusively for speed or distance, neglecting personal safety, lighting conditions, crime history, isolated road segments, or recent safety advisories. Sahachaara solves this by combining:
1. **Dynamic Route Safety Confidence Scoring**: Evaluating street lighting, recent harassment/crime incidents, weather, and POI density along navigation routes.
2. **Automated AI Safety Intelligence Ingestion**: Scanning news feeds and police advisories using Gemini AI to extract structured spatial safety incidents.
3. **Crowdsourced Road & Safety Incident Reporting**: Allowing citizens to submit real-time reports (e.g., poor lighting, isolated areas, flooding, harassment) that dynamically update regional safety heatmaps.
4. **Saha AI Small Language Model (SLM) Companion**: An interactive, context-aware co-driver assistant that answers travel queries, recommends safe stops, and triggers navigation actions.
5. **Emergency Assistance & POI Support**: Instant locating of nearest police stations, SHE Team zones, hospitals, and fuel stations.

---

## 2. Main Features

### Feature 1: Safe Navigation & Route Safety Confidence Engine
- **What it does**: Computes route geometries via OSRM (Open Source Routing Machine), segments routes into ~0.8 km units, queries spatial safety incidents/observations, integrates live weather, and calculates a normalized Safety Confidence Score (0% to 100%).
- **Implementation**: [backend/app/services/safety_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/safety_service.py), [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py), [frontend/app/navigation/page.tsx](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/navigation/page.tsx)
- **APIs Involved**: `POST /api/v1/safety/confidence`, `POST /api/v1/navigation/journey-support`
- **Database Entities**: SQL `RoadObservation`, SQL `Incident`, Firestore `safety_incidents`, Firestore `road_segments`

### Feature 2: Crowdsourced Safety & Road Incident Reporting
- **What it does**: Allows users to submit safety observation reports (lighting, damage, flooding, isolated area, harassment, etc.). Automatically double-writes to SQL database and Google Cloud Firestore, updates geohashed safety zones, and recalculates nearby road segment scores.
- **Implementation**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py), [firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py)
- **APIs Involved**: `POST /api/v1/safety/reports`
- **Database Entities**: SQL `RoadObservation`, Firestore `user_reports`, Firestore `safety_incidents`, Firestore `safety_zones`

### Feature 3: Saha AI Travel & Safety Companion
- **What it does**: Provides a session-aware conversational companion powered by Qwen3-4B SLM (via Together API) with custom tool classification (navigation trigger, nearby hospital search, safety score query).
- **Implementation**: [backend/app/services/ai_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/ai_service.py), [backend/app/services/slm_provider.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/slm_provider.py), [backend/app/services/memory_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/memory_service.py)
- **APIs Involved**: `POST /api/v1/ai/chat`, `GET /api/v1/ai/status`, `POST /api/v1/ai/plan`, `GET /api/v1/ai/memory/{session_id}`, `DELETE /api/v1/ai/memory/{session_id}`
- **Database Entities**: In-memory session store (`SessionMemory`), optional Firestore logging

### Feature 4: Automated Safety Intelligence Pipeline & Deduplication
- **What it does**: Ingests news articles and advisories, extracts structured incident metadata via Gemini AI, geocodes locations via Nominatim, performs spatiotemporal deduplication (URL match, normalized headline match, 300m spatial proximity check), and registers high-priority alerts (severity ≥ 9, confidence ≥ 0.7).
- **Implementation**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py), [demo_pipeline.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/demo_pipeline.py)
- **APIs Involved**: `POST /api/v1/safety/incidents/check-duplicate`, `POST /api/v1/safety/incidents`, `POST /api/v1/safety/pipeline/log`, `GET /api/v1/safety/incidents`
- **Database Entities**: SQL `Incident`, SQL `RoadObservation`, SQL `HighPriorityAlert`, SQL `ProcessingLog`, Firestore `safety_incidents`

### Feature 5: Emergency Assistance & POI Lookup
- **What it does**: Displays immediate emergency contact tools (SHE Teams, Police 100, Women Helpline 181, Ambulance 108), queries nearby police stations, hospitals, and fuel stations along routes using OpenStreetMap Overpass API and OSMPlacesProvider.
- **Implementation**: [backend/app/services/journey_support.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/journey_support.py), [frontend/app/emergency/page.tsx](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/emergency/page.tsx)
- **APIs Involved**: `POST /api/v1/navigation/journey-support`
- **Database Entities**: Dynamic spatial cache in backend memory and Firestore

---

## 3. Technology Stack

| Category | Technology | Usage in Project |
|---|---|---|
| **Backend Framework** | Python 3.11 / FastAPI | High-performance async REST API framework for navigation, AI companion, and safety scoring |
| **Frontend Framework** | Next.js 16 (React 19, TypeScript) | Server & client rendered UI application using App Router |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Lucide Icons, Framer Motion | Modern dark/light mode responsive layout, smooth modal animations |
| **Map Libraries** | MapLibre GL, Leaflet, React-Leaflet | Dynamic vector maps, route polyline rendering, safety heatmaps, POI markers |
| **Relational Database** | PostgreSQL / SQLite (SQLAlchemy ORM) | Core backend persistence for observations, incidents, high-priority alerts, and logs. Uses auto-fallback to SQLite (`sahachaara.db`) if PostgreSQL connection fails |
| **NoSQL / Cloud DB** | Google Cloud Firestore | Real-time geohashed document store for spatial incidents, user reports, safety zones, and road scores |
| **Cloud Functions** | Firebase Cloud Functions (Node.js) | Triggered backend functions (`onIncidentCreated`, `onReportSubmitted`, `recalculateSafetyZonesCron`) |
| **Authentication** | Firebase Authentication | Email/password sign-in, Google OAuth popup, password reset, auth state observer |
| **AI / SLM Services** | Qwen3-4B via Together API (`api.together.xyz`) | Fast Small Language Model for conversational companion, intent classification, and trip plan generation |
| **AI Ingestion Model** | Google Gemini AI | Parsing raw news articles into structured safety incidents |
| **Geocoding & Maps API** | OpenStreetMap Nominatim & Photon | Free-text location geocoding to latitude/longitude coordinates |
| **Routing Engine** | OSRM (Open Source Routing Machine) | Route geometry generation (`router.project-osrm.org`) |
| **POI Data** | Overpass API (`overpass-api.de`) | Querying spatial POIs (hospitals, police stations, fuel) |
| **Weather API** | Open-Meteo API | Free weather forecasts and live rain/precipitation data |
| **Deployment** | Vercel (Multi-Service Configuration) | Frontend and FastAPI backend hosted via unified `vercel.json` rewrites |

---

## 4. Application Flow

```
User Action (Web UI / Map / Chat)
       │
       ▼
Next.js Frontend Pages / Components (React 19)
       │
       ├─────────────────────────────────┐
       ▼                                 ▼
Next.js API Proxies              Firebase Auth SDK
(/api/ai/*, /api/safety/*)       (Email / Password / Google)
       │                                 │
       ▼                                 ▼
FastAPI Backend Server            Firebase Authentication
(Port 8001 / Vercel rewrite)             │
       │                                 │
       ├─────────────────────────┬───────┴─────────────────┐
       ▼                         ▼                         ▼
SQL Database (PostgreSQL/SQLite) Firestore NoSQL DB    External AI & Maps
(Observations, Incidents, Alerts) (Geohashed Incidents) (Together SLM, Gemini,
                                                         OSRM, Nominatim, Overpass)
```

---

## 5. Authentication & Authorization

- **Provider**: Firebase Authentication (`frontend/lib/auth.ts`, `frontend/lib/firebase.ts`)
- **Supported Methods**:
  - Email & Password (`signUpWithEmail`, `signInWithEmail`)
  - Google OAuth Popup (`signInWithGoogle`)
  - Password Reset (`sendPasswordReset`)
- **State Management**: React Context (`frontend/lib/context/auth-context.tsx`) wrapped around Next.js App Router layout.
- **Backend Authorization**: User reports submit user metadata if authenticated; backend safety pipelines accept crowdsourced reports with option for anonymous or verified submission.

---

## 6. External Services Summary

1. **Together API (`api.together.xyz`)**: Qwen3-4B model for Saha AI Companion chat and trip planning.
2. **Google Gemini API**: Extraction of structured incident payload from unstructured police news text.
3. **OSRM (`router.project-osrm.org`)**: Driving route geometry generation between lat/lng points.
4. **OSM Nominatim & Photon**: Forward/reverse geocoding of place names to lat/lng.
5. **OSM Overpass API**: Spatial querying of emergency infrastructure (Police, Hospital, SHE Teams).
6. **Open-Meteo API**: Live weather data retrieval for route safety scoring.
7. **Firebase Cloud Services**: Auth, Firestore, Cloud Functions, and Firebase Cloud Messaging (FCM).

> [!NOTE]
> All credentials and API keys are passed strictly via system environment variables (`.env` files) and are never exposed in source code.

---

## 7. Deployment Architecture

- Deployment strategy is defined in [vercel.json](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/vercel.json):
  - `frontend`: Next.js application built with framework `nextjs` from root `frontend/`.
  - `backend`: FastAPI Python application with entrypoint `app.main:app` from root `backend/`.
  - Rewrites: `/api/v1/(.*)` routes directly to backend service; all other requests route to frontend Next.js app.

---

## 8. Business Logic Highlights

- **Dual Database Persistence**: When a road observation or safety incident is created, it is saved in SQL (PostgreSQL or SQLite) and double-written to Firestore using `firestore_client.py`.
- **Spatiotemporal Deduplication**:
  1. Exact `source_url` match.
  2. Alphanumeric normalized headline match among active incidents.
  3. Spatial proximity: same incident type, same date, within **300 meters** (calculated using Haversine formula).
- **Geohash Spatial Precision**:
  - Safety Incidents: Precision 7 (~150m x 150m)
  - Safety Zones: Precision 6 (~1.2km x 0.6km)
  - Road Segments: Precision 7 (~150m)
- **Safety Score Calculation Formula**:
  - Base Score = 100
  - Deduction for Incidents: $-\sum (\text{Severity} \times 1.5 \times \text{Distance Weight})$
  - Deduction for Poor Lighting / Road Damage: $-\sum (\text{Severity} \times 3.0)$
  - Weather Deduction: Rain/Storm penalty (-10)
  - POI Safety Bonus: $+\text{Police Station Density Bonus (up to +10)}$
  - Normalized range: Clamped strictly between **0 and 100**.

---

## 9. Known Issues & Limitations

1. **Nominatim Geocoding Rate Limits**: Nominatim API requires a custom `User-Agent` and enforces rate limits (~1 req/sec). Heavy batch ingestion may encounter 429 status if unthrottled.
2. **SQLite Single-Writer Concurrency**: When fallback SQLite mode is active (`sahachaara.db`), concurrent write spikes may trigger brief lock timeouts. PostgreSQL is recommended for production.
3. **External OSRM Public Endpoint Dependency**: Public OSRM server (`router.project-osrm.org`) has strict usage caps. A self-hosted OSRM container should be deployed for production scale.

---

## 10. Document Cross-References

- Complete Technical Architecture & Data Flows: [ARCHITECTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/ARCHITECTURE.md)
- Directory Structure & Key Files Map: [PROJECT_STRUCTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_STRUCTURE.md)
- SQL & Firestore Database Models: [DATABASE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/DATABASE.md)
- API Catalog & Endpoint Definitions: [API_DOCUMENTATION.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/API_DOCUMENTATION.md)
- Setup, Installation & Deployment: [SETUP.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/SETUP.md)
