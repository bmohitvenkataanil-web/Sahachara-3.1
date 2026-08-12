# API Documentation — Sahachaara 2.0

> Complete catalog of RESTful HTTP API endpoints in the Sahachaara FastAPI backend and Next.js serverless proxy layer.

---

## 1. Overview & Base URLs

- **FastAPI Backend Base URL**: `http://localhost:8001` (or `http://localhost:8000` via config)
- **Next.js Frontend Proxy Base URL**: `http://localhost:3000/api`
- **Interactive OpenAPI Specification**: `http://localhost:8001/docs` (Swagger UI) or `http://localhost:8001/redoc` (ReDoc)
- **Response Format**: `application/json`

---

## 2. System Diagnostics & Health Endpoints

### Endpoint: `GET /health`
- **Source File**: [backend/app/main.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/main.py)
- **Purpose**: System health check used by load balancers and monitoring tools.
- **Auth Required**: No
- **Response `200 OK`**:
  ```json
  {
    "status": "healthy",
    "app": "Sahachaara",
    "version": "0.1.0",
    "environment": "development"
  }
  ```

---

### Endpoint: `GET /`
- **Source File**: [backend/app/main.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/main.py)
- **Purpose**: API root greeting endpoint.
- **Auth Required**: No
- **Response `200 OK`**:
  ```json
  {
    "message": "Welcome to Sahachaara API",
    "docs": "/docs"
  }
  ```

---

## 3. Saha AI Companion Routers (`/api/v1/ai`)

### Endpoint: `GET /api/v1/ai/status`
- **Source File**: [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
- **Purpose**: Returns running state of SLM model (Qwen3-4B via Together API) and backend AI telemetry.
- **Auth Required**: No
- **Response `200 OK`**:
  ```json
  {
    "status": "online",
    "model_architecture": "Small Language Model (SLM)",
    "model_name": "qwen3-4b",
    "base_url": "https://api.together.xyz/v1",
    "last_http_status": 200,
    "last_response_time_ms": 12.0,
    "last_error": null
  }
  ```

---

### Endpoint: `POST /api/v1/ai/test`
- **Source File**: [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
- **Purpose**: Direct raw connection test to Together SLM provider.
- **Request Body**:
  ```json
  {
    "prompt": "Hello Saha AI"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "response": "Hello! I am Saha, your AI travel companion.",
    "model": "qwen3-4b"
  }
  ```

---

### Endpoint: `POST /api/v1/ai/chat`
- **Source File**: [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
- **Proxy Endpoint**: `POST /api/ai/chat` ([frontend/app/api/ai/chat/route.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/api/ai/chat/route.ts))
- **Purpose**: Session-aware chat with Tool Execution (Navigation, Nearby Hospital, Safety Score) and live POI intelligence.
- **Auth Required**: No
- **Request Body (`ChatRequest`)**:
  ```json
  {
    "message": "Find nearest hospital to my location",
    "persona": "companion",
    "session_id": "sess-987123",
    "context": {
      "currentLocation": { "lat": 17.3850, "lng": 78.4867 }
    }
  }
  ```
- **Response `200 OK` (`ChatResponse`)**:
  ```json
  {
    "response": "Here are the nearest medical facilities found near your location...",
    "persona": "companion",
    "is_demo": false,
    "suggestions": ["Show route", "Check safety score"],
    "cards": [
      {
        "type": "hospital",
        "title": "Osmania General Hospital",
        "distance": "1.2 km"
      }
    ],
    "session_id": "sess-987123"
  }
  ```

---

### Endpoint: `POST /api/v1/ai/plan`
- **Source File**: [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
- **Proxy Endpoint**: `POST /api/ai/plan` ([frontend/app/api/ai/plan/route.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/api/ai/plan/route.ts))
- **Purpose**: Generates structured multi-day travel itineraries enriched with safety notes, driving tips, and budget breakdowns.
- **Request Body (`PlanRequest`)**:
  ```json
  {
    "prompt": "Plan a 2-day safe weekend trip to Gandipet Lake for a solo traveler",
    "session_id": "sess-987123"
  }
  ```
- **Response `200 OK`**: JSON object containing generated itinerary, daily activities, safety advisories, and estimated budget breakdown.

---

### Endpoint: `GET /api/v1/ai/memory/{session_id}`
- **Source File**: [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
- **Purpose**: Retrieves remembered session context and conversation message history for a given session ID.
- **Path Parameter**: `session_id` (string)
- **Response `200 OK`**:
  ```json
  {
    "session_id": "sess-987123",
    "context": { ... },
    "messages": [
      { "role": "user", "content": "Hello" },
      { "role": "model", "content": "Hi! How can I assist your journey?" }
    ]
  }
  ```

---

### Endpoint: `DELETE /api/v1/ai/memory/{session_id}`
- **Source File**: [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
- **Purpose**: Clears stored session memory for the given session ID.
- **Response `200 OK`**:
  ```json
  {
    "message": "Session memory cleared for session_id 'sess-987123'"
  }
  ```

---

## 4. Navigation & Journey Support Routers (`/api/v1/navigation`)

### Endpoint: `POST /api/v1/navigation/journey-support`
- **Source File**: [backend/app/routers/navigation.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/navigation.py)
- **Proxy Endpoint**: `POST /api/navigation/journey-support` ([frontend/app/api/navigation/journey-support/route.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/api/navigation/journey-support/route.ts))
- **Purpose**: Retrieves nearby emergency infrastructure (hospitals, police stations, fuel stations) along a navigation route geometry.
- **Request Body (`JourneySupportRequest`)**:
  ```json
  {
    "routeId": "route-001",
    "currentPosition": { "lat": 17.3850, "lng": 78.4867 },
    "routeGeometry": [
      { "lat": 17.3850, "lng": 78.4867 },
      { "lat": 17.3910, "lng": 78.4920 }
    ]
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "data": {
      "hospitals": [...],
      "policeStations": [...],
      "fuelStations": [...]
    }
  }
  ```

---

## 5. Safety & Crowdsourcing Routers (`/api/v1/safety`)

### Endpoint: `POST /api/v1/safety/reports`
- **Source File**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Proxy Endpoint**: `POST /api/safety/reports` ([frontend/app/api/safety/reports/route.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/api/safety/reports/route.ts))
- **Purpose**: Submits a crowdsourced road condition/safety report. Saves to SQL database and double-writes to Firestore, updating safety zones and road segment scores.
- **Request Body (`CreateReportRequest`)**:
  ```json
  {
    "latitude": 17.3850,
    "longitude": 78.4867,
    "category": "lighting",
    "severity": 4,
    "description": "Streetlight broken near dark stretch"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "report": {
      "id": "c1f2e3d4-5678-4abc-9def-123456789abc",
      "firestore_id": "report_987123",
      "latitude": 17.3850,
      "longitude": 78.4867,
      "category": "lighting",
      "severity": 4,
      "description": "Streetlight broken near dark stretch",
      "timestamp": "2026-08-12T00:00:00Z"
    }
  }
  ```

---

### Endpoint: `POST /api/v1/safety/confidence`
- **Source File**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Proxy Endpoint**: `POST /api/safety/confidence` ([frontend/app/api/safety/confidence/route.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/api/safety/confidence/route.ts))
- **Purpose**: Calculates segment-by-segment safety confidence scores (0-100) along a route geometry based on observations, weather, and POI density.
- **Request Body (`SafetyConfidenceRequest`)**:
  ```json
  {
    "routeId": "route-001",
    "currentPosition": { "lat": 17.3850, "lng": 78.4867 },
    "routeGeometry": [
      { "lat": 17.3850, "lng": 78.4867 },
      { "lat": 17.3950, "lng": 78.4950 }
    ]
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "route_id": "route-001",
    "overall_confidence_score": 85.5,
    "risk_level": "low",
    "segments": [...],
    "weather": { "condition": "Clear", "temp_c": 28.0 }
  }
  ```

---

### Endpoint: `POST /api/v1/safety/incidents/check-duplicate`
- **Source File**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Purpose**: Performs spatiotemporal deduplication check against existing SQL incidents using URL and headline normalization.
- **Request Body (`DuplicateCheckRequest`)**:
  ```json
  {
    "url": "https://telanganatoday.com/hyderabad-safety-advisory",
    "headline": "Stalking incident reported near Jubilee Hills"
  }
  ```
- **Response `200 OK` (If unique)**: `{"status": "unique"}`
- **Response `200 OK` (If duplicate)**: `{"status": "skipped", "reason": "duplicate_url", "id": "..."}`

---

### Endpoint: `POST /api/v1/safety/incidents`
- **Source File**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Purpose**: Ingests new safety incident. Geocodes missing coordinates via Nominatim, performs deduplication, double-writes to Firestore, and creates high-priority alerts if severity ≥ 9.
- **Request Body (`IncidentCreate`)**:
  ```json
  {
    "headline": "Stalking incident near Jubilee Hills",
    "summary": "Suspicious person reported near park entrance",
    "incident_type": "stalking",
    "severity": 8,
    "confidence": 0.9,
    "location": "Jubilee Hills Road No. 36",
    "city": "Hyderabad",
    "state": "Telangana",
    "incident_date": "2026-08-11"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "incident_id": "inc-12345",
    "firestore_incident_id": "fs-inc-987",
    "observation_id": "obs-456",
    "alert_id": null,
    "geocoded": true,
    "latitude": 17.4325,
    "longitude": 78.4073
  }
  ```

---

### Endpoint: `GET /api/v1/safety/incidents`
- **Source File**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Purpose**: Queries incidents directly from the SQL database with optional category and active filtering.
- **Query Parameters**:
  - `incident_type` (optional string)
  - `active_only` (optional boolean, default `true`)
- **Response `200 OK`**: JSON array of matching `Incident` objects.

---

### Endpoint: `GET /api/v1/safety/health`
- **Source File**: [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Purpose**: Runs diagnostic checks on Firestore connection and returns project status.
- **Response `200 OK`**:
  ```json
  {
    "status": "healthy",
    "database": "Firestore",
    "project_id": "sahachaara-trial",
    "initialized": true,
    "error": null
  }
  ```

---

## 6. API Data Movement Diagram

```
POST /api/v1/safety/reports
       │
       ▼
Pydantic Validation (CreateReportRequest)
       │
       ▼
PostgreSQL / SQLite Insert (RoadObservation) ──[Flush SQL Transaction]
       │
       ▼
Firestore Write (user_reports collection)
       │
       ▼
Firestore Auto-Approve (safety_incidents & safety_zones)
       │
       ▼
SQL Transaction Commit ──► JSON Response { status: "success" }
```

---

## 7. Document Cross-References

- Overall System Overview & Use Cases: [PROJECT_OVERVIEW.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_OVERVIEW.md)
- Complete Directory & File Map: [PROJECT_STRUCTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_STRUCTURE.md)
- Technical Architecture & Data Flows: [ARCHITECTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/ARCHITECTURE.md)
- SQL & Firestore Database Models: [DATABASE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/DATABASE.md)
- Environment Setup & Installation Guide: [SETUP.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/SETUP.md)
