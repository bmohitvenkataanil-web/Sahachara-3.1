# Setup & Deployment Guide — Sahachaara 2.0

> Step-by-step instructions for local development setup, environment configuration, database seeding, testing, and Vercel production deployment.

---

## 1. System Prerequisites

| Requirement | Recommended Version | Verification Command | Notes |
|---|---|---|---|
| **Python** | 3.11+ | `python --version` | Required for FastAPI backend and ingestion scripts |
| **Node.js** | 20.x or 22.x | `node --version` | Required for Next.js 16 frontend |
| **npm** | 10.x+ | `npm --version` | Node package manager |
| **PostgreSQL** | 14+ | `psql --version` | Optional. If unavailable, backend automatically uses SQLite (`sahachaara.db`) |
| **Git** | 2.x+ | `git --version` | Version control |

---

## 2. Environment Variables Catalog

> [!IMPORTANT]
> Never commit actual API keys, secrets, or database passwords to version control. Copy environment templates to local `.env` files.

### 2.1 Backend Environment Variables (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
# Application Settings
APP_NAME=Sahachaara
APP_VERSION=0.1.0
DEBUG=True
ENVIRONMENT=development

# Relational Database Connection (PostgreSQL or SQLite fallback)
DATABASE_URL=postgresql://postgres:password@localhost:5432/sahachaara

# Security
SECRET_KEY=change-me-in-production
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# CORS Allowed Origins
ALLOWED_ORIGINS=["http://localhost:3000","http://127.0.0.1:3000"]

# Saha AI Small Language Model (SLM) Settings (Together API)
SAHA_AI_MODEL=qwen3-4b
SAHA_AI_BASE_URL=https://api.together.xyz/v1
SAHA_AI_API_KEY=your_together_api_key_here
DEBUG_AI=True
DEMO_MODE=False

# API Target URL
NEXT_PUBLIC_API_URL=http://localhost:8001
```

### 2.2 Frontend Environment Variables (`frontend/.env.local`)

Create `frontend/.env.local`:

```env
# FastAPI Backend URL Proxy Target
NEXT_PUBLIC_API_URL=http://localhost:8001

# Firebase Web App Credentials
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

---

## 3. Local Installation & Setup

### Step 1: Clone Repository
```bash
git clone https://github.com/vortex/sahachaara.git
cd sahachaara
```

### Step 2: Set Up Backend Service

```bash
# Navigate to backend directory
cd backend

# Create Python virtual environment
python -m venv venv

# Activate virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt
```

### Step 3: Set Up Frontend Service

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node dependencies
npm install
```

---

## 4. Running Local Development Servers

To run the complete platform, start both the FastAPI backend server and Next.js dev server in parallel.

### 1. Start FastAPI Backend (Port 8001)
```bash
cd backend
# Ensure virtual environment is activated
uvicorn app.main:app --host 0.0.0.0 --port 8001 --reload
```
- Server API: `http://localhost:8001`
- OpenAPI Documentation: `http://localhost:8001/docs`

### 2. Start Next.js Frontend (Port 3000)
```bash
cd frontend
npm run dev
```
- Web Application UI: `http://localhost:3000`

---

## 5. Database Seeding & Demo Scripts

The codebase provides test runners and seeding scripts to populate initial incidents and test pipelines:

### 1. Seed Gandipet Lake Safety Demo Data
Populates sample road observations around Gandipet Lake, Hyderabad:
```bash
python scripts/seed_gandipet_demo.py
```

### 2. Run End-to-End Safety Intelligence Pipeline Demo
Simulates Gemini article parsing, deduplication checks, and incident double-writing:
```bash
python demo_pipeline.py
```

### 3. Test Gandipet Route Navigation Scenario
Runs automated test assertion for Gandipet route safety score calculations:
```bash
python test_gandipet_demo.py
```

### 4. Test Crowdsourced User Report Submission
Submits test observation and verifies SQL and Firestore writes:
```bash
python test_user_report.py
```

---

## 6. Production Build & Deployment

### 6.1 Frontend Production Build
```bash
cd frontend
npm run build
npm run start
```

### 6.2 Vercel Multi-Service Deployment

Sahachaara is pre-configured for Vercel multi-service hosting via [vercel.json](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/vercel.json):

1. **Deploying via Vercel CLI**:
   ```bash
   npm i -g vercel
   vercel --prod
   ```
2. **Rewrites Architecture**:
   - `/api/v1/*` paths automatically route to Python FastAPI service (`backend/app/main.py`).
   - All client routes (`/*`) automatically route to Next.js App Router (`frontend/`).

---

## 7. Troubleshooting Common Issues

### Issue 1: PostgreSQL Connection Refused
- **Symptom**: `[-] Database auto-creation error: could not connect to server`
- **Resolution**: This is normal in local environments without a running PostgreSQL daemon. The backend automatically switches to SQLite (`sahachaara.db`) with message:
  `[!] Database: PostgreSQL connection refused. Falling back to SQLite: sqlite:///.../sahachaara.db`

### Issue 2: SLM Companion Error ("API Key missing")
- **Symptom**: `HTTP 500: Failed to process chat request: SAHA_AI_API_KEY not configured`
- **Resolution**: Ensure `SAHA_AI_API_KEY` is set in `backend/.env` with your Together API key (`api.together.xyz`).

### Issue 3: Nominatim Geocoding Rate Limits
- **Symptom**: `Nominatim geocoding failed: HTTP 429 Too Many Requests`
- **Resolution**: Nominatim enforces strict rate limits (~1 req/sec). In test scripts, ensure a `time.sleep(1.0)` delay between geocoding requests or specify explicit `latitude` and `longitude` coordinates in payloads.

---

## 8. Document Cross-References

- System Features & Project Scope: [PROJECT_OVERVIEW.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_OVERVIEW.md)
- Complete Directory Map: [PROJECT_STRUCTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/PROJECT_STRUCTURE.md)
- Technical Architecture & Sequence Diagrams: [ARCHITECTURE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/ARCHITECTURE.md)
- Database Schemas & Collections: [DATABASE.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/DATABASE.md)
- API Catalog & Requests: [API_DOCUMENTATION.md](file:///d:/Antigravity/Sahachara%202.0/Sahachara_2.0-main/API_DOCUMENTATION.md)
