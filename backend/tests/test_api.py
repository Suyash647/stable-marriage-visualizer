"""
API tests for /run-algorithm and /health endpoints.
Requires: pip install -r requirements.txt (fastapi, httpx, pytest)
Run with: pytest tests/test_api.py -v
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_sample_endpoint():
    resp = client.get("/sample")
    assert resp.status_code == 200
    data = resp.json()
    assert "men_preferences" in data
    assert "women_preferences" in data


def test_run_algorithm_valid_input():
    payload = {
        "men_preferences": {"A": ["X", "Y", "Z"], "B": ["Y", "X", "Z"], "C": ["Z", "X", "Y"]},
        "women_preferences": {"X": ["B", "C", "A"], "Y": ["A", "B", "C"], "Z": ["C", "A", "B"]},
    }
    resp = client.post("/run-algorithm", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert data["is_stable"] is True
    assert len(data["man_optimal_matching"]) == 3
    assert len(data["steps"]) > 0


def test_run_algorithm_mismatched_sizes_returns_422():
    payload = {
        "men_preferences": {"A": ["X"], "B": ["X"]},
        "women_preferences": {"X": ["A", "B"]},
    }
    resp = client.post("/run-algorithm", json=payload)
    assert resp.status_code == 422


def test_run_algorithm_missing_field_returns_422():
    resp = client.post("/run-algorithm", json={"men_preferences": {"A": ["X"]}})
    assert resp.status_code == 422


def test_run_algorithm_empty_body_returns_422():
    resp = client.post("/run-algorithm", json={})
    assert resp.status_code == 422
