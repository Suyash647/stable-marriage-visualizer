# Stable Marriage Algorithm Visualizer

An interactive full-stack app for exploring the **Gale-Shapley Stable Marriage
Algorithm**: enter preference lists for two groups, step through every
proposal and rejection, and compare man-optimal vs. woman-optimal stable
matchings.

---

## Features

- Enter (or randomly generate) preference lists for two groups
- Full input validation with clear error messages
- Step-by-step proposal/rejection/engagement visualization with
  Play / Pause / Next / Previous / Reset controls
- Man-optimal vs. woman-optimal matching comparison
- Stability verification (reports any blocking pairs)
- Time/space complexity display
- Dark mode, mobile-responsive UI
- Download results as JSON, copy to clipboard

## Tech Stack

| Layer      | Technology                       |
|------------|-----------------------------------|
| Frontend   | React, Tailwind CSS, Axios, Vite |
| Backend    | FastAPI, Python 3.13              |
| Deployment | Vercel (frontend), Render (backend) |
| Containers | Docker, Docker Compose           |

## Folder Structure

```
stable-marriage-visualizer/
├── frontend/           # React + Tailwind SPA
│   ├── src/
│   │   ├── api/         # Axios client
│   │   ├── components/  # Reusable UI components + tests
│   │   ├── pages/        # Home / Input / Visualize / Results
│   │   └── App.jsx
│   ├── Dockerfile
│   └── vercel.json
├── backend/             # FastAPI service
│   ├── app/
│   │   ├── gale_shapley.py   # Core algorithm
│   │   └── main.py           # API endpoints
│   ├── tests/
│   ├── Dockerfile
│   └── render.yaml
├── docs/
├── docker-compose.yml
└── README.md
```

## Local Setup

### Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# Swagger UI: http://localhost:8000/docs
```

Run tests:

```bash
python3 -m unittest tests.test_gale_shapley -v   # pure-Python, no deps needed
pytest tests/ -v                                  # full suite incl. API tests
```

### Frontend

```bash
cd frontend
cp .env.example .env      # set VITE_API_BASE_URL if backend isn't on localhost:8000
npm install
npm run dev
# App: http://localhost:5173
```

Run tests:

```bash
npm run test
```

### Docker Compose (both services)

```bash
docker compose up --build
# Frontend: http://localhost:5173
# Backend:  http://localhost:8000
```

## Deployment

### Backend → Render

1. Push this repo to GitHub.
2. In Render, create a **New Web Service**, connect the repo, set root
   directory to `backend/`.
3. Render will detect `render.yaml`, or set manually:
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Note the deployed URL (e.g. `https://stable-marriage-backend.onrender.com`).

### Frontend → Vercel

1. In Vercel, import the repo, set root directory to `frontend/`.
2. Framework preset: Vite.
3. Add environment variable `VITE_API_BASE_URL` = your Render backend URL.
4. Deploy.

### CORS

Once both are deployed, update `allow_origins` in `backend/app/main.py` from
`"*"` to your actual Vercel domain for production security.

## API Documentation

### `GET /health`
Returns `{"status": "ok"}`.

### `GET /sample`
Returns a sample preference set for prefilling the form.

### `POST /run-algorithm`

Request body:
```json
{
  "men_preferences": {"A": ["X","Y","Z"], "B": ["Y","X","Z"], "C": ["Z","X","Y"]},
  "women_preferences": {"X": ["B","C","A"], "Y": ["A","B","C"], "Z": ["C","A","B"]}
}
```

Response:
```json
{
  "steps": [{"round": 1, "proposer": "A", "proposed_to": "X", "action": "propose", "detail": "..."}],
  "man_optimal_matching": {"A": "X", "B": "Y", "C": "Z"},
  "woman_optimal_matching": {"A": "X", "B": "Y", "C": "Z"},
  "is_stable": true,
  "blocking_pairs": [],
  "complexities": {"time": "O(n^2)", "space": "O(n^2)"}
}
```

Interactive docs available at `/docs` (Swagger) once the backend is running.

## Test Coverage

- **Algorithm unit tests** (`backend/tests/test_gale_shapley.py`): 10 valid
  cases, 5 edge cases, 5 invalid-input cases — 20/20 passing, verified in
  this environment with pure-Python `unittest` (no external deps required).
- **API tests** (`backend/tests/test_api.py`): endpoint-level tests via
  FastAPI's `TestClient` — written and syntax-verified, requires
  `pip install -r requirements.txt` to execute.
- **Frontend tests** (`frontend/src/components/__tests__/`): Vitest +
  Testing Library component tests — written, requires `npm install` to
  execute.

## Known Limitations / Verification Status

This project was built in a sandboxed environment **without internet
access**, so the following could not be executed or confirmed directly —
please verify on a machine with network access before treating it as
production-ready:

- `npm install` / `npm run build` for the frontend
- `pip install -r requirements.txt` and running the FastAPI server / pytest suite
- `docker compose up` (Docker itself wasn't available in the build sandbox)
- Actual deployment to Vercel and Render

Everything that *could* be verified offline was: the core algorithm and its
20 unit tests ran and passed with zero dependencies, and all Python files
passed `py_compile` syntax checks.

## Future Improvements

- Support for incomplete preference lists (some participants may prefer
  being unmatched to some options) — the classic Hospital/Residents variant
  - Persist run history to the SQLite database (`docs/` folder outlines a
    proposed schema)
- User accounts to save/share preference sets
- PDF export of results (currently JSON-only)
- WebSocket-based live step streaming instead of one-shot API response
