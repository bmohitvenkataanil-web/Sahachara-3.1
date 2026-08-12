# Project Structure Map — Sahachaara 2.0

> Complete structural directory map and file classification guide for the Sahachaara codebase.

---

## 1. Directory Tree Overview

```
Sahachara_2.0-main/
├── PROJECT_OVERVIEW.md            # Comprehensive project overview & feature catalog
├── PROJECT_STRUCTURE.md           # Detailed directory tree & file categorization
├── ARCHITECTURE.md                # System architecture, data flows & sequence diagrams
├── DATABASE.md                    # Dual database schemas (SQLAlchemy & Firestore)
├── API_DOCUMENTATION.md           # Complete FastAPI & Next.js API catalog
├── SETUP.md                       # Installation, configuration & deployment guide
├── vercel.json                    # Vercel multi-service deployment rewrites
├── demo_pipeline.py               # End-to-end Python demo script for AI safety ingestion
├── hyderabad_safety_intelligence.json # Seed dataset of Hyderabad safety incidents
├── test_firestore_mock.py         # Test runner for Firestore client operations
├── test_gandipet_demo.py          # Test suite for Gandipet lake route safety scenario
├── test_user_report.py            # Test script for crowdsourced report submission
├── backend/                       # Python FastAPI Backend Service
│   ├── requirements.txt           # Python dependencies
│   ├── .env.example               # Backend environment variable template
│   └── app/                       # Core FastAPI Application Code
│       ├── main.py                # FastAPI entry point, lifespan, CORS & table creation
│       ├── core/                  # Configuration & database connection engine
│       │   ├── config.py          # Pydantic base settings & environment settings
│       │   └── database.py        # SQLAlchemy engine (PostgreSQL + SQLite fallback)
│       ├── models/                # SQLAlchemy ORM Data Models
│       │   ├── base.py            # Abstract Base model with UUID PK & timestamp mixin
│       │   ├── incident.py        # Hyderabad safety incident entity schema
│       │   ├── observation.py     # Crowdsourced road observation entity schema
│       │   ├── alert.py            # High-priority alert entity schema
│       │   └── processing_log.py  # AI pipeline log entity schema
│       ├── schemas/               # Pydantic Request/Response Validation Schemas
│       │   ├── ai.py              # Chat, trip plan, itinerary & intelligence schemas
│       │   └── safety.py          # Incident create, duplicate check & report schemas
│       ├── routers/               # API Endpoint Controllers
│       │   ├── ai.py              # AI companion chat, trip planning & session memory API
│       │   ├── navigation.py      # Journey support POI locator API
│       │   └── safety.py          # Crowdsourced reporting, confidence score & pipeline API
│       └── services/              # Core Domain Business Logic
│           ├── ai_service.py      # SLM tool execution, intent classification & chat
│           ├── safety_service.py  # Haversine distance, segment score & confidence engine
│           ├── journey_support.py # Emergency POI fetcher & spatial cache manager
│           ├── memory_service.py  # Session conversation memory manager
│           ├── model_manager.py   # SLM model availability verifier
│           ├── slm_provider.py    # Together API client wrapper for Qwen3-4B
│           └── intelligence/      # External Provider Adapters
│               ├── base.py        # Abstract intelligence provider interface
│               ├── places_provider.py # OpenStreetMap / Overpass places provider
│               └── weather_provider.py# Open-Meteo live weather provider
├── firebase/                      # Google Cloud Firestore & Firebase Backend
│   ├── firebase.json              # Firebase project configuration (Firestore rules & indexes)
│   ├── firestore.rules            # Security rules for Firestore document collections
│   ├── firestore.indexes.json     # Composite index definitions for spatial queries
│   ├── firestore_client.py        # Async Python adapter for Firestore reads/writes & geohashing
│   ├── firestore_schema.md        # Firestore collection & field documentation
│   ├── seed_data.json             # Seed data JSON for Firestore initialization
│   └── functions/                 # Firebase Cloud Functions (Node.js)
│       ├── index.js               # Cloud Functions (triggers for zones, road scores & CRON)
│       └── package.json           # Node.js dependencies for Cloud Functions
├── frontend/                      # Next.js 16 Web Application (React 19, TypeScript)
│   ├── package.json               # Node.js dependencies & scripts
│   ├── tsconfig.json              # TypeScript configuration
│   ├── next.config.ts             # Next.js build & header configuration
│   ├── app/                       # Next.js App Router Structure
│   │   ├── layout.tsx             # Root UI layout, theme provider & navigation header
│   │   ├── page.tsx               # Primary landing page & interactive safety map dashboard
│   │   ├── globals.css            # Tailwind CSS v4 custom variables & themes
│   │   ├── (dashboard)/           # Dashboard route group
│   │   │   └── dashboard/page.tsx # Detailed safety analytics & zone score dashboard
│   │   ├── auth/                  # Firebase authentication pages
│   │   │   ├── sign-in/page.tsx   # Login page
│   │   │   ├── sign-up/page.tsx   # Registration page
│   │   │   └── forgot-password/   # Password reset request page
│   │   ├── emergency/page.tsx     # One-touch emergency SOS & helpline dashboard
│   │   ├── journey-score/page.tsx # Route safety score details & breakdown page
│   │   ├── navigation/page.tsx    # Live navigation UI with turn-by-turn guidance
│   │   ├── planner/page.tsx       # AI trip itinerary planning workspace
│   │   ├── settings/page.tsx      # User preferences & notification settings
│   │   └── api/                   # Next.js Serverless API Proxies
│   │       ├── ai/                # Proxy endpoints for FastAPI AI companion routes
│   │       ├── navigation/        # Proxy endpoints for FastAPI route support
│   │       └── safety/            # Proxy endpoints for FastAPI reporting & confidence
│   ├── components/                # Modular UI Components
│   │   ├── assistant/             # Saha AI Chat overlay & voice companion components
│   │   ├── emergency/             # SOS triggers & quick contact cards
│   │   ├── layout/                # Navigation bar, sidebar & footer components
│   │   ├── navigation/            # Map rendering, route input & turn-by-turn guidance
│   │   ├── planner/               # Trip itinerary generator UI cards
│   │   ├── score/                 # Safety score gauge & confidence meters
│   │   └── ui/                    # Reusable Radix UI & styled primitive components
│   └── lib/                       # Frontend Utilities, Hooks & Services
│       ├── auth.ts                # Firebase authentication SDK wrappers
│       ├── firebase.ts            # Firebase app initialization instance
│       ├── context/               # React Context Providers (Auth, Navigation, AI)
│       ├── hooks/                 # Custom React hooks (useGeolocation, useNavigationEngine)
│       ├── services/              # Client services (OSRMRoutingProvider, MapLibreProvider)
│       └── types/                 # TypeScript interface definitions
└── scripts/                       # Maintenance & Seeding Utilities
    └── seed_gandipet_demo.py      # Seed script for Hyderabad Gandipet Lake safety demo
```

---

## 2. Directory Purpose & Interactions

| Directory Path | Primary Purpose | Contained File Types | Primary Interactions |
|---|---|---|---|
| `backend/app/core/` | System setup, environment parsing, SQL DB connection pooling | `.py` | Imports settings from `.env`, initializes SQLAlchemy engine used by routers and services |
| `backend/app/models/` | Declarative relational database model definitions | `.py` | Extended by `database.py`, queried by `safety_service.py` and routers |
| `backend/app/schemas/` | Pydantic validation schemas for API inputs/outputs | `.py` | Used in `backend/app/routers/` for endpoint request body and response payload typing |
| `backend/app/routers/` | FastAPI REST controller routes handling incoming HTTP requests | `.py` | Calls domain services, queries SQL DB via dependency injection (`get_db`), interacts with Firestore |
| `backend/app/services/` | Core domain application business logic & calculations | `.py` | Orchestrates external APIs (Together, Gemini, Nominatim, Overpass, Open-Meteo) and DB operations |
| `firebase/` | Google Cloud Firestore database configuration & python adapter | `.json`, `.rules`, `.py`, `.js` | Imported by FastAPI backend (`firestore_client.py`) and executed serverlessly in Cloud Functions |
| `frontend/app/` | Next.js App Router pages, layouts, and API proxy handlers | `.tsx`, `.ts` | Renders user interface, connects to client services and sends API requests to backend |
| `frontend/components/` | Reusable React client components | `.tsx` | Assembled within Next.js pages in `frontend/app/` |
| `frontend/lib/` | Frontend state context, custom hooks, and external providers | `.ts`, `.tsx` | Injected into components and pages for Firebase auth, map rendering, and live location |

---

## 3. Important Files Ranking

### Critical Files (Core Application Operation)

1. [backend/app/main.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/main.py)
   - **Role**: FastAPI backend entry point, initializes database tables, handles startup SLM verification, defines CORS policy, mounts API routers.
2. [firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py)
   - **Role**: Async Python client adapter providing geohashing, Firestore reads/writes, incident double-writing, zone safety score calculation, and spatial range queries.
3. [frontend/app/page.tsx](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/page.tsx)
   - **Role**: Primary user entry page, integrates full interactive map, incident feed, quick SOS tools, and Saha AI companion.
4. [vercel.json](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/vercel.json)
   - **Role**: Root deployment specification routing requests between frontend Next.js server and backend FastAPI service.
5. [backend/app/core/database.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/core/database.py)
   - **Role**: Database connection manager; attempts PostgreSQL connection probe and automatically falls back to SQLite (`sahachaara.db`) if PostgreSQL is unreachable.

### Important Files (Significant Functionality)

1. [backend/app/services/safety_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/safety_service.py)
   - **Role**: Implements Haversine distance math, route segmentation, safety score calculation, weather penalty logic, and spatial observation filtering.
2. [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
   - **Role**: REST endpoints for submitting user reports, requesting route safety confidence, running deduplication checks, and ingesting incidents.
3. [backend/app/services/ai_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/ai_service.py)
   - **Role**: Tool intent classifier and execution coordinator for Saha AI SLM companion.
4. [frontend/lib/services/navigation/OSRMRoutingProvider.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/lib/services/navigation/OSRMRoutingProvider.ts)
   - **Role**: Client-side provider fetching OSRM route geometry and decoding polyline steps.
5. [firebase/functions/index.js](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/functions/index.js)
   - **Role**: Firebase Cloud Functions handling background recalculations of safety zones and automated incident notifications.
6. [demo_pipeline.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/demo_pipeline.py)
   - **Role**: End-to-end Python pipeline demonstrator for Gemini article parsing, deduplication testing, and ingestion verification.

### Supporting Files (Configuration, Utilities & Helpers)

1. [backend/app/core/config.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/core/config.py): Application settings loader powered by `pydantic-settings`.
2. [backend/app/services/slm_provider.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/slm_provider.py): Together API client wrapper for Qwen3-4B SLM interactions.
3. [frontend/lib/auth.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/lib/auth.ts): Firebase authentication client methods.
4. [frontend/lib/firebase.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/lib/firebase.ts): Firebase App SDK instance initialization.
5. [scripts/seed_gandipet_demo.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/scripts/seed_gandipet_demo.py): Populates Firestore and SQL DB with sample incidents around Gandipet Lake, Hyderabad.

---

## 4. Key Categorized Index

- **Entry Points**:
  - FastAPI: [backend/app/main.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/main.py)
  - Next.js Web: [frontend/app/page.tsx](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/app/page.tsx)
  - Firebase Cloud Functions: [firebase/functions/index.js](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/functions/index.js)
- **API Endpoint Controllers**:
  - [backend/app/routers/ai.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/ai.py)
  - [backend/app/routers/navigation.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/navigation.py)
  - [backend/app/routers/safety.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/routers/safety.py)
- **Database Code**:
  - [backend/app/core/database.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/core/database.py)
  - [backend/app/models/incident.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/incident.py)
  - [backend/app/models/observation.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/models/observation.py)
  - [firebase/firestore_client.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/firebase/firestore_client.py)
- **Authentication Code**:
  - [frontend/lib/auth.ts](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/lib/auth.ts)
  - [frontend/lib/context/auth-context.tsx](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/frontend/lib/context/auth-context.tsx)
- **Business Logic & Services**:
  - [backend/app/services/safety_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/safety_service.py)
  - [backend/app/services/ai_service.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/ai_service.py)
  - [backend/app/services/journey_support.py](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/backend/app/services/journey_support.py)

---

## 5. Document Cross-References

- Overall System Overview & Use Cases: [PROJECT_OVERVIEW.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_OVERVIEW.md)
- Complete Technical Architecture & Diagrams: [ARCHITECTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/ARCHITECTURE.md)
- Database Entities & Firestore Schemas: [DATABASE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/DATABASE.md)
- API Catalog & Endpoints: [API_DOCUMENTATION.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/API_DOCUMENTATION.md)
- Environment Setup & Installation Guide: [SETUP.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/SETUP.md)
