# Technical Architecture — Sahachaara 2.0

> High-level architecture, component breakdown, data flow pipelines, security design, and Mermaid sequence diagrams for Sahachaara 2.0.

---

## 1. High-Level System Architecture

```mermaid
graph TB
    subgraph Client Layer (Browser)
        UI[Next.js 16 Web Application]
        MAP[MapLibre GL / Leaflet Visualizer]
        AUTH_SDK[Firebase Auth Web SDK]
    end

    subgraph Serverless & Proxy Layer
        VERCEL[Vercel Unified Gateway]
        NEXT_API[Next.js API Routes /api/*]
    end

    subgraph Backend Core (Python / FastAPI)
        API[FastAPI Application App]
        CORS[CORS Middleware]
        LIFESPAN[Lifespan / Model Verifier]
        
        subgraph Routers
            R_AI[AI Router /api/v1/ai]
            R_NAV[Navigation Router /api/v1/navigation]
            R_SAF[Safety Router /api/v1/safety]
        end

        subgraph Business Services
            S_AI[AIService & SLM Provider]
            S_MEM[MemoryService Session Store]
            S_SAF[SafetyService & Haversine Engine]
            S_JOU[JourneySupportService & Cache]
            S_INT[Intelligence Providers]
        end
    end

    subgraph Dual Persistence Layer
        SQL[(PostgreSQL / SQLite Database)]
        FS[(Google Cloud Firestore NoSQL)]
        CF[Firebase Cloud Functions]
    end

    subgraph External Intelligence Services
        TOGETHER[Together API - Qwen3-4B SLM]
        GEMINI[Google Gemini AI Model]
        OSRM[OSRM Route Engine]
        NOMINATIM[OSM Nominatim Geocoder]
        OVERPASS[OSM Overpass POI API]
        WEATHER[Open-Meteo Weather API]
    end

    UI --> AUTH_SDK
    UI --> MAP
    UI --> VERCEL
    VERCEL --> NEXT_API
    NEXT_API --> API
    API --> CORS
    CORS --> LIFESPAN
    API --> R_AI
    API --> R_NAV
    API --> R_SAF

    R_AI --> S_AI
    R_AI --> S_MEM
    R_NAV --> S_JOU
    R_SAF --> S_SAF

    S_AI --> TOGETHER
    S_AI --> S_INT
    S_SAF --> S_INT
    S_SAF --> SQL
    S_SAF --> FS
    S_JOU --> OVERPASS

    S_INT --> NOMINATIM
    S_INT --> WEATHER

    FS --> CF
    CF --> FS
    GEMINI --> R_SAF
    OSRM --> UI
```

---

## 2. Component Architecture

### 2.1 Frontend Architecture (Next.js 16 / React 19)
- **App Router Layout**: Central layout `frontend/app/layout.tsx` wraps top navigation header, global CSS themes, toast notification provider (`sonner`), and context providers.
- **Context Providers**:
  - `AuthProvider` (`frontend/lib/context/auth-context.tsx`): React context holding Firebase `user` state and token observer (`onAuthStateChanged`).
  - `NavigationProvider` (`frontend/lib/context/navigation-context.tsx`): Manages active origin/destination coordinates, calculated OSRM route geometry, and segment scores.
  - `AICompanionProvider` (`frontend/lib/context/ai-companion-context.tsx`): Holds session ID, active persona, message history array, and voice assistant state.
- **UI & Visualization Components**:
  - `MapLibreProvider` & `React-Leaflet`: Render base vector map, markers, safety heatmap overlay, and route polyline with safety color coding (Green = Safe, Yellow = Moderate, Red = Unsafe).
  - `AssistantOverlay` (`frontend/components/assistant/`): Floating Saha AI companion drawer for real-time chat and voice interaction.
  - `EmergencyWidget` (`frontend/components/emergency/`): SOS single-click popup trigger and direct call buttons for local helplines (100, 181, 108).

### 2.2 Backend Architecture (FastAPI 0.115+)
- **Application Engine**: Instantiated in [backend/app/main.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/main.py) with lifespan handler that verifies SLM connectivity on startup and initializes SQL schema metadata.
- **Core Database Manager**: [backend/app/core/database.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/core/database.py) manages connection pooling (`pool_pre_ping=True`, `pool_size=10`) with automatic PostgreSQL connection probing and SQLite fallback.
- **Service Layer Pattern**: Business logic is encapsulated in singleton service instances:
  - `AIService` & `SLMProvider`: Handles natural language understanding, intent classification (`navigate`, `nearby_hospital`, `safety_score`), and memory session updates.
  - `SafetyService`: Segments polylines into 0.8 km intervals, calculates spatial Haversine distances, queries DB for active observations, applies weather adjustments, and returns composite safety confidence.
  - `FirestoreClient`: Async wrapper in [firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py) providing geohashed index encoding (`encode_geohash`) and transaction writes.

---

## 3. End-to-End Data Flow Pipelines

### Flow 1: Crowdsourced Road & Safety Report Submission

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as Next.js Web UI
    participant Proxy as Next.js API Proxy
    participant API as FastAPI backend (/api/v1/safety/reports)
    participant SQL as PostgreSQL / SQLite DB
    participant FS as Google Cloud Firestore
    participant CF as Cloud Functions (recalculate)

    User->>UI: Selects category (lighting, isolated), severity (1-5), submits report
    UI->>Proxy: POST /api/safety/reports {lat, lng, category, severity, description}
    Proxy->>API: Forwards payload to FastAPI /api/v1/safety/reports
    API->>SQL: Inserts RoadObservation row & flushes transaction
    API->>FS: Submits user_report doc & auto-approves safety_incident doc
    API->>FS: Synchronously triggers update_safety_zone & update_nearby_road_scores
    FS-->>CF: Firestore trigger fires background recalculation
    API->>SQL: Commits SQL transaction
    API-->>Proxy: Returns {status: "success", report: {...}, firestore_id}
    Proxy-->>UI: Displays success toast notification & places map marker
```

### Flow 2: Route Safety Confidence & POI Calculation

```mermaid
sequenceDiagram
    autonumber
    actor Traveler
    participant UI as Next.js Navigation Page
    participant OSRM as OSRM Routing API
    participant API as FastAPI backend (/api/v1/safety/confidence)
    participant Weather as Open-Meteo API
    participant Overpass as OSM Overpass API
    participant SQL as SQL DB (Observations)

    Traveler->>UI: Enters Origin & Destination
    UI->>OSRM: Fetches route geometry polyline
    OSRM-->>UI: Returns route geometry coordinates
    UI->>API: POST /api/v1/safety/confidence {routeId, currentPosition, routeGeometry}
    API->>Weather: Fetches current precipitation & wind speed
    API->>Overpass: Queries police stations, hospitals & fuel stations along polyline
    API->>SQL: Queries active road observations near polyline
    API->>API: Segments polyline into 0.8km segments & computes segment scores (0-100)
    API-->>UI: Returns overall confidence score, color-coded segments, POIs & weather warnings
    UI->>Traveler: Displays color-coded polyline map & safety metrics card
```

### Flow 3: AI Companion Chat & Intent Execution

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as Saha AI Chat Drawer
    participant API as FastAPI backend (/api/v1/ai/chat)
    participant Mem as MemoryService Session Store
    participant Classifier as Intent Classifier
    participant Provider as OSMPlacesProvider / WeatherProvider
    participant SLM as Together API (Qwen3-4B)

    User->>UI: Types message "Find nearby police station"
    UI->>API: POST /api/v1/ai/chat {message, session_id, context}
    API->>Mem: Loads or creates SessionMemory
    API->>Classifier: Classifies intent -> "nearby_police"
    Classifier->>Provider: Executes OSM places lookup for police stations
    Provider-->>Classifier: Returns nearest police stations (lat, lng, distance)
    API->>SLM: Formulates augmented prompt with retrieved POI context & queries SLM
    SLM-->>API: Returns natural language response
    API->>Mem: Appends user and model messages to memory history
    API-->>UI: Returns ChatResponse {response, cards, suggestions}
    UI->>User: Displays message bubble & actionable POI cards
```

---

## 4. Database Dual Synchronization Architecture

To balance low-latency relational querying with real-time reactive mobile web applications, Sahachaara implements a **Dual-Write Architecture**:

1. **SQL Database (Primary Relational Engine)**:
   - Manages strict tabular data structures (`road_observations`, `incidents`, `high_priority_alerts`, `processing_logs`).
   - Uses SQLAlchemy Session transactions. If SQL write fails, request immediately rolls back and raises HTTP 500.
2. **Google Cloud Firestore (Real-Time NoSQL Engine)**:
   - Manages spatial documents (`safety_incidents`, `user_reports`, `safety_zones`, `road_segments`).
   - Uses inline spatial geohashes to support bounding-box and radius queries.
   - Updates are non-blocking or gracefully isolated so network timeout errors in Firestore do not crash primary SQL workflows.

---

## 5. Security & Protection Architecture

- **CORS Management**: Configured in [backend/app/main.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/main.py) with configurable allowed origins (`allowed_origins`).
- **Input Validation**: All incoming API payloads are parsed and sanitized using `Pydantic v2` models, ensuring float range validation for coordinates (`-90 <= lat <= 90`, `-180 <= lng <= 180`) and bounds checking on severity values (`1 <= severity <= 10`).
- **Firestore Security Rules**: Configured in [firebase/firestore.rules](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore.rules) enforcing read/write permissions per collection:
  - `safety_incidents`, `safety_zones`, `road_segments`: Public read; create/update restricted to authenticated users or backend service role.
  - `user_reports`: Authenticated create access; admin read/update access.
- **Credentials & Key Isolation**: API keys (Together SLM, Firebase, Gemini) are stored strictly in environment variables (`.env`) and parsed via Pydantic settings (`backend/app/core/config.py`). Secrets are never committed to version control.

---

## 6. Document Cross-References

- High-Level Application Features: [PROJECT_OVERVIEW.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_OVERVIEW.md)
- Complete Directory & File Map: [PROJECT_STRUCTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_STRUCTURE.md)
- Detailed Entity Schemas & Tables: [DATABASE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/DATABASE.md)
- Complete API Route Catalog: [API_DOCUMENTATION.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/API_DOCUMENTATION.md)
- Installation, Environment & Local Execution: [SETUP.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/SETUP.md)
