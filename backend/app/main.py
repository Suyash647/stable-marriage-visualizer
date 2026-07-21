"""
FastAPI backend for the Stable Marriage Algorithm Visualizer.

Run locally:
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000

Swagger UI: http://localhost:8000/docs
"""
from typing import Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from app.gale_shapley import run_gale_shapley, InvalidPreferenceError

app = FastAPI(
    title="Stable Marriage Algorithm Visualizer API",
    description="Run and visualize the Gale-Shapley Stable Marriage Algorithm.",
    version="1.0.0",
)

# In production, replace "*" with your deployed frontend origin (e.g. Vercel URL)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RunAlgorithmRequest(BaseModel):
    men_preferences: Dict[str, List[str]] = Field(
        ..., example={"A": ["X", "Y", "Z"], "B": ["Y", "X", "Z"], "C": ["Z", "X", "Y"]}
    )
    women_preferences: Dict[str, List[str]] = Field(
        ..., example={"X": ["B", "C", "A"], "Y": ["A", "B", "C"], "Z": ["C", "A", "B"]}
    )


class StepResponse(BaseModel):
    round: int
    proposer: str
    proposed_to: str
    action: str
    detail: str


class RunAlgorithmResponse(BaseModel):
    steps: List[StepResponse]
    man_optimal_matching: Dict[str, str]
    woman_optimal_matching: Dict[str, str]
    is_stable: bool
    blocking_pairs: List[List[str]]
    complexities: Dict[str, str]


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.get("/sample")
def get_sample_data():
    """Returns a sample preference set the frontend can prefill."""
    return {
        "men_preferences": {"A": ["X", "Y", "Z"], "B": ["Y", "X", "Z"], "C": ["Z", "X", "Y"]},
        "women_preferences": {"X": ["B", "C", "A"], "Y": ["A", "B", "C"], "Z": ["C", "A", "B"]},
    }


@app.post("/run-algorithm", response_model=RunAlgorithmResponse)
def run_algorithm(payload: RunAlgorithmRequest):
    try:
        result = run_gale_shapley(payload.men_preferences, payload.women_preferences)
    except InvalidPreferenceError as e:
        raise HTTPException(status_code=422, detail=str(e))
    return result
