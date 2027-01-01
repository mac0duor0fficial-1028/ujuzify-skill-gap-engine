import time
import numpy as np
import pytest
from fastapi.testclient import TestClient
from api.main import app
from config.settings import settings
from core_nlp.cv_parser import redact_pii, extract_cv_text
from core_nlp.skill_extractor import KenyanICTSkillExtractor
from core_nlp.embedder import encode_text
from core_nlp.hybrid_matcher import compute_hybrid_score, classify_fit_tier
from core_nlp.gap_analyzer import diagnose_skill_gaps
from features.job_ingestion.brightermonday_scraper import fetch_sample_or_live_jobs, classify_computing_track

client = TestClient(app)


def _get_recruiter_headers() -> dict:
    resp = client.post(
        "/api/auth/login",
        json={"username": settings.RECRUITER_USERNAME, "password": settings.RECRUITER_PASSWORD},
    )
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


# --- MODULE 1: JOB INGESTION (TC-01 to TC-04) ---
def test_tc01_scraper_metadata_extraction():
    jobs = fetch_sample_or_live_jobs(pages=1)
    assert len(jobs) >= 1
    assert all("career_track" in j and "experience_level" in j and "work_type" in j for j in jobs)


def test_tc02_track_classification_consistency():
    assert classify_computing_track("Junior Backend Python Developer") == "Software Engineering"
    assert classify_computing_track("Graduate Data Analyst") == "Data Science & Analytics"


def test_tc03_csv_upload_requires_auth():
    resp = client.post("/api/jobs/upload-csv", files={"file": ("jobs.csv", b"title\nBackend Dev", "text/csv")})
    assert resp.status_code in (401, 403)


def test_tc04_malformed_csv_rejected():
    headers = _get_recruiter_headers()
    resp = client.post(
        "/api/jobs/upload-csv",
        headers=headers,
        files={"file": ("bad.csv", b"wrong_col\nValue1", "text/csv")},
    )
    assert resp.status_code == 422


# --- MODULE 2: CV PARSING & CANONICAL NER (TC-05 to TC-08) ---
def test_tc05_pii_redaction_and_text_cleaning():
    raw = "Macphalen Oduor | Email: oduor@jkuat.ac.ke | Tel: +254 712 345 678 | Python Developer"
    cleaned = redact_pii(raw)
    assert "oduor@jkuat.ac.ke" not in cleaned
    assert "+254 712 345 678" not in cleaned
    assert "[REDACTED_EMAIL]" in cleaned and "[REDACTED_PHONE]" in cleaned


def test_tc06_corrupted_or_invalid_file_rejected():
    with pytest.raises(ValueError):
        extract_cv_text(b"NOT_A_VALID_PDF_STREAM", "corrupt.pdf")


def test_tc07_canonical_alias_normalization():
    extractor = KenyanICTSkillExtractor()
    skills = extractor.extract_canonical_skills("Experience with ReactJS, Postgres, and M-Pesa Daraja API.")
    assert {"react", "postgresql", "mpesa_daraja"}.issubset(skills)


def test_tc08_non_technical_text_returns_empty_set():
    extractor = KenyanICTSkillExtractor()
    skills = extractor.extract_canonical_skills("Experienced hospitality manager and retail supervisor.")
    assert skills == set()


# --- MODULE 3: HYBRID MATCHER (TC-09 to TC-12) ---
def test_tc09_high_match_score_for_aligned_profile():
    v1 = np.asarray(encode_text("Python FastAPI PostgreSQL backend engineer"), dtype=float)
    v2 = np.asarray(encode_text("Backend Developer Python FastAPI PostgreSQL"), dtype=float)
    score = compute_hybrid_score(v1, v2, {"python", "fastapi", "postgresql"}, {"python", "fastapi", "postgresql"})
    assert score > 85.0


def test_tc10_near_fit_classification_band():
    assert classify_fit_tier(76.2) == "Near-Fit"


def test_tc11_upskilling_classification_band():
    assert classify_fit_tier(61.5) == "Upskilling Recommended"


def test_tc12_single_cv_encoding_and_scoring_latency():
    start = time.perf_counter()
    v1 = np.asarray(encode_text("Software Engineering graduate skilled in Python and SQL"), dtype=float)
    _ = compute_hybrid_score(v1, v1, {"python", "sql"}, {"python", "sql", "docker"})
    elapsed = time.perf_counter() - start
    assert elapsed < 3.0


# --- MODULE 4: SKILL-GAP & ROADMAP ENGINE (TC-13 to TC-16) ---
def test_tc13_skill_gap_frequency_ranking():
    mock_jobs = [
        {"extracted_skills": ["python", "docker", "aws"]},
        {"extracted_skills": ["python", "docker"]},
        {"extracted_skills": ["python", "postgresql"]},
    ]
    gaps = diagnose_skill_gaps({"python"}, mock_jobs)
    assert gaps[0]["missing_skill"] == "docker"
    assert gaps[0]["market_demand_pct"] == 66.7


def test_tc14_zero_gaps_when_all_skills_present():
    mock_jobs = [{"extracted_skills": ["python", "sql"]}]
    gaps = diagnose_skill_gaps({"python", "sql"}, mock_jobs)
    assert gaps == []


def test_tc15_learning_milestone_attached_to_gap():
    mock_jobs = [{"extracted_skills": ["mpesa_daraja"]}]
    gaps = diagnose_skill_gaps(set(), mock_jobs)
    assert "Daraja" in gaps[0]["recommended_milestone"]


def test_tc16_top_gaps_capped_at_eight():
    mock_jobs = [{"extracted_skills": [f"skill_{i}" for i in range(12)]}]
    gaps = diagnose_skill_gaps(set(), mock_jobs)
    assert len(gaps) <= 8


# --- MODULE 5: WEB ROUTES, JWT AUTH & ERROR HANDLING (TC-17 to TC-20) ---
def test_tc17_recruiter_login_issues_jwt():
    resp = client.post(
        "/api/auth/login",
        json={"username": settings.RECRUITER_USERNAME, "password": settings.RECRUITER_PASSWORD},
    )
    assert resp.status_code == 200
    assert "access_token" in resp.json()


def test_tc18_unauthenticated_recruiter_route_blocked():
    resp = client.get("/api/recruiter/candidates")
    assert resp.status_code in (401, 403)


def test_tc19_oversized_cv_upload_rejected():
    oversized = b"0" * (5 * 1024 * 1024 + 10)
    resp = client.post("/api/graduate/analyze-cv", files={"file": ("huge.pdf", oversized, "application/pdf")})
    assert resp.status_code == 400


def test_tc20_invalid_cv_extension_returns_http_400():
    resp = client.post(
        "/api/graduate/analyze-cv",
        files={"file": ("payload.exe", b"MZ_BYTES", "application/octet-stream")},
    )
    assert resp.status_code == 400
