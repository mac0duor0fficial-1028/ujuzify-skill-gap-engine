# core_nlp/hybrid_matcher.py
import numpy as np
from config.settings import settings

def compute_hybrid_score(cv_vec: np.ndarray, job_vec: np.ndarray, cv_skills: set[str], job_skills: set[str]) -> float:
    denom = float(np.linalg.norm(cv_vec) * np.linalg.norm(job_vec))
    cosine_sim = float(np.dot(cv_vec, job_vec) / (denom + 1e-9))
    cosine_sim = max(0.0, min(1.0, cosine_sim))
    skill_overlap = len(cv_skills.intersection(job_skills)) / max(len(job_skills), 1)
    score = (settings.SEMANTIC_WEIGHT * cosine_sim + settings.OVERLAP_WEIGHT * skill_overlap) * 100.0
    return round(score, 2)

def classify_fit_tier(top_score: float) -> str:
    if top_score >= 85.0:
        return "Strong Fit"
    if 70.0 <= top_score < 85.0:
        return "Near-Fit"
    return "Upskilling Recommended"
