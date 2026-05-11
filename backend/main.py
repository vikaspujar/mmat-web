from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, Dict, Any
import json
import os

from database import engine, get_db, Base
from models import Assessment

Base.metadata.create_all(bind=engine)

app = FastAPI(title="MMAT - Mainframe Maturity Assessment Tool")

# In production the frontend is served by FastAPI itself (no CORS needed).
# In local dev the Vite proxy handles it. We keep localhost origins for convenience.
_extra_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", "http://localhost:4173",
        "http://localhost:3000", "http://localhost:5174",
        *_extra_origins,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load question data once at startup
DATA_FILE = os.path.join(os.path.dirname(__file__), "data", "questions.json")
with open(DATA_FILE, "r", encoding="utf-8") as f:
    QUESTIONS_DATA = json.load(f)

WEIGHTAGE_FACTORS = {"High": 1.0, "Medium": 0.5, "Low": 0.25}
MATURITY_LEVELS = QUESTIONS_DATA.get("maturity_levels", [])

SCORED_TABS = ["sdlc", "infrastructure", "tools", "applications", "data", "roadmap"]


def compute_scores(answers: Dict) -> Dict:
    scores = {}
    for tab_id in SCORED_TABS:
        tab_data = QUESTIONS_DATA.get(tab_id, {})
        questions = tab_data.get("questions", [])
        tab_answers = answers.get(tab_id, {})

        weighted_sum = 0.0
        weighted_max = 0.0
        answered = 0
        total_scoreable = 0

        for q in questions:
            q_num = q["question_number"]
            scoring_map = q.get("scoring", {})
            if not scoring_map:
                continue

            total_scoreable += 1
            ans_data = tab_answers.get(q_num, {})
            response = ans_data.get("response", "")
            weightage = ans_data.get("weightage", q.get("default_weightage", "High"))
            wf = WEIGHTAGE_FACTORS.get(weightage, 1.0)

            # Max score for this question (excluding NA)
            numeric_scores = [
                v for k, v in scoring_map.items()
                if k != "Not Applicable" and isinstance(v, (int, float))
            ]
            if not numeric_scores:
                continue
            max_score = max(numeric_scores)
            weighted_max += max_score * wf

            if response and response != "":
                score_val = scoring_map.get(response)
                if score_val == "NA" or score_val is None:
                    continue
                answered += 1
                weighted_sum += float(score_val) * wf

        pct = round((weighted_sum / weighted_max * 100) if weighted_max > 0 else 0, 2)
        accuracy = round((answered / total_scoreable * 100) if total_scoreable > 0 else 0, 2)

        maturity = "Not Assessed"
        for lvl in MATURITY_LEVELS:
            if lvl["min"] <= pct <= lvl["max"]:
                maturity = lvl["level"]
                break

        scores[tab_id] = {
            "score": pct,
            "maturity_level": maturity,
            "accuracy": accuracy,
            "answered": answered,
            "total": total_scoreable,
        }
    return scores


# ----- Pydantic schemas -----

class AssessmentCreate(BaseModel):
    name: str
    client_name: Optional[str] = ""
    project_name: Optional[str] = ""


class AssessmentUpdate(BaseModel):
    name: Optional[str] = None
    client_name: Optional[str] = None
    project_name: Optional[str] = None
    answers: Optional[Dict[str, Any]] = None
    status: Optional[str] = None


class AssessmentOut(BaseModel):
    id: int
    name: str
    client_name: str
    project_name: str
    created_at: str
    updated_at: str
    answers: Dict
    scores: Dict
    status: str

    class Config:
        from_attributes = True


# ----- Routes -----

@app.get("/api/questions")
def get_questions():
    return QUESTIONS_DATA


@app.get("/api/assessments")
def list_assessments(db: Session = Depends(get_db)):
    items = db.query(Assessment).order_by(Assessment.updated_at.desc()).all()
    return [
        {
            "id": a.id,
            "name": a.name,
            "client_name": a.client_name,
            "project_name": a.project_name,
            "created_at": a.created_at.isoformat() if a.created_at else "",
            "updated_at": a.updated_at.isoformat() if a.updated_at else "",
            "status": a.status,
            "scores": a.scores or {},
        }
        for a in items
    ]


@app.post("/api/assessments", status_code=201)
def create_assessment(payload: AssessmentCreate, db: Session = Depends(get_db)):
    a = Assessment(
        name=payload.name,
        client_name=payload.client_name or "",
        project_name=payload.project_name or "",
        answers={},
        scores={},
    )
    db.add(a)
    db.commit()
    db.refresh(a)
    return {"id": a.id, "name": a.name}


@app.get("/api/assessments/{assessment_id}")
def get_assessment(assessment_id: int, db: Session = Depends(get_db)):
    a = db.query(Assessment).filter(Assessment.id == assessment_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Assessment not found")
    return {
        "id": a.id,
        "name": a.name,
        "client_name": a.client_name,
        "project_name": a.project_name,
        "created_at": a.created_at.isoformat() if a.created_at else "",
        "updated_at": a.updated_at.isoformat() if a.updated_at else "",
        "answers": a.answers or {},
        "scores": a.scores or {},
        "status": a.status,
    }


@app.put("/api/assessments/{assessment_id}")
def update_assessment(assessment_id: int, payload: AssessmentUpdate, db: Session = Depends(get_db)):
    a = db.query(Assessment).filter(Assessment.id == assessment_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Assessment not found")
    if payload.name is not None:
        a.name = payload.name
    if payload.client_name is not None:
        a.client_name = payload.client_name
    if payload.project_name is not None:
        a.project_name = payload.project_name
    if payload.answers is not None:
        a.answers = payload.answers
        a.scores = compute_scores(payload.answers)
    if payload.status is not None:
        a.status = payload.status
    db.commit()
    db.refresh(a)
    return {
        "id": a.id,
        "scores": a.scores,
        "status": a.status,
    }


@app.delete("/api/assessments/{assessment_id}", status_code=204)
def delete_assessment(assessment_id: int, db: Session = Depends(get_db)):
    a = db.query(Assessment).filter(Assessment.id == assessment_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Assessment not found")
    db.delete(a)
    db.commit()


@app.get("/api/health")
def health():
    return {"status": "ok"}


# ── Serve the React build in production ──────────────────────────────────────
# Railway builds the frontend into ../frontend/dist before starting the server.
# When that directory exists we mount it; in local dev the Vite server handles
# the frontend separately so this block is simply a no-op.
_STATIC_DIR = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.isdir(_STATIC_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(_STATIC_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str):
        # Serve index.html for every non-API route so React Router works.
        return FileResponse(os.path.join(_STATIC_DIR, "index.html"))
