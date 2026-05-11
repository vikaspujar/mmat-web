# MMAT — Mainframe Maturity Assessment Tool

A web application that replicates and extends the Excel-based Mainframe Maturity Assessment Tool (MitN). Assess an organisation's mainframe maturity across six pillars and generate a scored summary with radar and bar charts.

## Pillars assessed

| Pillar | Questions |
|--------|-----------|
| Mainframe SDLC | 28 |
| Mainframe Infrastructure | 34 |
| Tools & Utilities | 39 |
| Mainframe Applications | 95 |
| Mainframe Data | 28 |
| Enterprise Roadmap | 23 |

**Maturity levels:** 0–20 Not Established · 21–40 Developing · 41–60 Established · 61–80 Advanced · 81–100 Innovative

## Tech stack

- **Frontend** — React 18 + TypeScript + Vite + Tailwind CSS + Recharts
- **Backend** — Python FastAPI + SQLAlchemy
- **Database** — SQLite (local) / PostgreSQL (cloud)

---

## Run locally

### Prerequisites
- Python 3.10+
- Node.js 18+

### Start

```powershell
# Windows PowerShell
.\start.ps1
```

Or manually:

```powershell
# Terminal 1 — backend (port 8770)
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8770 --reload

# Terminal 2 — frontend (port 5173)
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**

---

## Deploy to Railway (free, public URL)

1. **Push this repo to GitHub** (already done if you're reading this).

2. **Sign up** at [railway.app](https://railway.app) with your GitHub account.

3. **New Project → Deploy from GitHub repo** → select `vikaspujar/mmat-web`.

4. **Add PostgreSQL**: In your project dashboard → **+ New** → **Database** → **PostgreSQL**.  
   Railway automatically sets the `DATABASE_URL` environment variable.

5. **Generate a public domain**: Service → **Settings** → **Networking** → **Generate Domain**.

Railway auto-redeploys on every `git push`.

---

## Environment variables

| Variable | Required for | Description |
|----------|-------------|-------------|
| `DATABASE_URL` | Production | PostgreSQL connection string (set automatically by Railway) |
| `PORT` | Production | HTTP port (set automatically by Railway) |
| `CORS_ORIGINS` | Optional | Comma-separated extra allowed origins |

---

## Project structure

```
mmat-web/
├── backend/
│   ├── main.py          # FastAPI app + all API routes
│   ├── models.py        # SQLAlchemy Assessment model
│   ├── database.py      # SQLite (local) / PostgreSQL (prod) engine
│   ├── requirements.txt
│   └── data/
│       └── questions.json   # All 247 questions extracted from Excel
├── frontend/
│   └── src/
│       ├── App.tsx
│       ├── api.ts
│       ├── types.ts
│       └── components/
│           ├── AssessmentEditor.tsx
│           ├── AssessmentList.tsx
│           ├── AssessmentTab.tsx
│           ├── ProjectInfoTab.tsx
│           ├── SummaryTab.tsx
│           └── NewAssessmentModal.tsx
├── railway.toml         # Railway build/deploy config
├── nixpacks.toml        # Nixpacks build phases
├── start.ps1            # Windows one-click start
└── start.bat            # Windows cmd one-click start
```
