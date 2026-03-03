# Autonomous AI Creative Studio

Web platform for creative generation with optional Blender/LLM integration. No authentication or user management.

---

## Commands to run (local, no database)

**One-time setup**

```bash
# Backend (from project root)
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cd ..

# Frontend
cd frontend
npm install
cd ..
```

Create `frontend/.env.local` with:
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

**Every time you run the app**

Open two terminals. In both, go to the project root (the folder that contains `backend` and `frontend`), e.g. `cd "C:\Projects\New folder\claude"`.

```bash
# Terminal 1 — backend
backend\.venv\Scripts\activate
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

```bash
# Terminal 2 — frontend
cd frontend
npm run dev
```

Then open **http://localhost:3000**. API: http://localhost:8000, docs: http://localhost:8000/docs

---

## Local only (no database) — recommended for Cursor / in-app use

Runs with **no PostgreSQL, Redis, or Celery**. Data is in-memory (lost on restart). Generation is simulated so the UI works end-to-end.

1. **Backend**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate   # Windows
   pip install -r requirements.txt
   ```
   Ensure `LOCAL_DEV=true` in `.env` (or leave default). From the **project root** (parent of `backend`):
   ```bash
   uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Frontend**
   ```bash
   cd frontend
   npm install
   ```
   Create `frontend/.env.local` with:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_WS_URL=ws://localhost:8000
   ```
   Then (from the `frontend` folder):
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

- **Uploads** in local mode are saved to `uploads/` next to the project and served at `/uploads/...`.
- **Voice** returns a placeholder transcript if `STT_SERVICE_URL` is not set.
- **Claude:** "Open in Claude", "From LinkedIn", and "From Gmail" open your Claude app (set `NEXT_PUBLIC_CLAUDE_APP_URL` in `frontend/.env.local`). Set `CLAUDE_AGENT_URL` in backend `.env` to send generation requests to your in-app Claude agent (same as Blender flow).
- To use a real database and Blender later, set `LOCAL_DEV=false` and configure PostgreSQL, Redis, and Blender URLs.

---

## Tech stack

- **Frontend:** Next.js 14 (App Router), TypeScript, TailwindCSS, Three.js (GLB viewer), Zustand, Axios, native WebSocket
- **Backend:** FastAPI, PostgreSQL, Redis, Celery, SQLAlchemy, Alembic, boto3 (S3-compatible storage)
- **Deploy:** Docker Compose (frontend, backend, postgres, redis, celery worker)

## Quick start with Docker

1. **Clone and set environment**
   ```bash
   cd claude
   cp .env.example .env
   # Edit .env: set BLENDER_REST_URL and BLENDER_WS_URL to your Blender service.
   # For local runs, leave POSTGRES/REDIS as in .env.example or use defaults in docker-compose.
   ```

2. **Run all services**
   ```bash
   docker compose up --build
   ```
   - Frontend: http://localhost:3000  
   - Backend API: http://localhost:8000  
   - API docs: http://localhost:8000/docs  

3. **Blender service**
   The app expects a Blender service at `BLENDER_REST_URL` and `BLENDER_WS_URL`. If you don’t have one yet, use a stub that:
   - `POST /generate` accepts `{ project_id, prompt, mode, style, render_preset, image_url? }` and returns e.g. `{ "ok": true }`
   - `WS /ws/projects/{project_id}` sends JSON `{ "stage": "rendering", "progress": 60 }` for progress updates

   Without a real Blender service, create one or point to a mock; otherwise generation will return 502.

## Step-by-step setup (without Docker)

### Backend

1. **Python 3.12+, PostgreSQL, Redis**
   ```bash
   cd backend
   python -m venv .venv
   .venv\Scripts\activate   # Windows
   # source .venv/bin/activate  # Linux/macOS
   pip install -r requirements.txt
   ```

2. **Environment**
   ```bash
   cp ../.env.example ../.env
   # Set DATABASE_URL, DATABASE_URL_SYNC, REDIS_URL, BLENDER_* in .env
   ```

3. **Database**
   ```bash
   # Create DB: creative_studio
   alembic upgrade head
   ```

4. **Run API and Celery**
   ```bash
   # Terminal 1
   uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000

   # Terminal 2
   celery -A backend.workers.celery_app worker --loglevel=info
   ```

### Frontend

1. **Node 20+**
   ```bash
   cd frontend
   npm install
   ```

2. **Environment**
   - Ensure `.env` (or `.env.local`) has:
     - `NEXT_PUBLIC_API_URL=http://localhost:8000`
     - `NEXT_PUBLIC_WS_URL=ws://localhost:8000`

3. **Run**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## Project structure

```
/frontend
  /app          # Next.js App Router (pages, layout)
  /components   # UI (GLBViewer, ProgressTracker, etc.)
  /lib          # API client (axios)
  /store        # Zustand
  /hooks        # useProjectWs
  /types        # TS types
  /utils        # cn, etc.

/backend
  /routers      # projects, upload, voice, ws
  /services     # project_service, blender_client, s3_service
  /models       # SQLAlchemy (Project, Asset, JobStatus)
  /schemas      # Pydantic
  /core         # config, security, websocket, redis_pubsub
  /workers      # Celery app + tasks
  /db           # session, base
  /alembic      # migrations
```

## API overview

- `POST /api/projects/generate` — create project and start generation (body: mode, prompt, style, render_preset).
- `POST /api/projects/{id}/modify` — new version from modification_prompt.
- `GET /api/projects` — list (search, mode, style, skip, limit).
- `GET /api/projects/{id}` — project detail with assets and job status.
- `WS /ws/projects/{project_id}` — real-time progress { stage, progress }.
- `POST /api/upload/image` — upload image (multipart); returns URL.
- `POST /api/voice/transcribe` — upload audio; returns transcript (requires STT_SERVICE_URL).

## Security (minimal)

- File size and type validation on upload.
- Input validation via Pydantic.
- Rate limiting via Redis (per-IP).
- CORS from env.
- Signed S3 URLs when S3 is configured.
- No authentication; do not expose directly to the internet without a reverse proxy and hardening.

## License

Use as needed for your project.
