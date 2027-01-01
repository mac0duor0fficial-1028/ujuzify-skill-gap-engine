import json
from collections import defaultdict
import numpy as np
from database.connection import get_db_connection
from core_nlp.cv_parser import extract_cv_text
from core_nlp.skill_extractor import KenyanICTSkillExtractor
from core_nlp.embedder import encode_text
from core_nlp.hybrid_matcher import compute_hybrid_score, classify_fit_tier
from core_nlp.gap_analyzer import diagnose_skill_gaps

def analyze_graduate_cv(file_bytes: bytes, filename: str, exp_filter: str | None = None) -> dict:
    clean_text = extract_cv_text(file_bytes, filename)
    extractor = KenyanICTSkillExtractor()
    cv_skills = extractor.extract_canonical_skills(clean_text)
    cv_vec = np.asarray(encode_text(clean_text), dtype=float)

    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT jp.job_id, jp.title, jp.company_name, jp.source_url, jp.career_track,
                       jp.experience_level, jp.work_type, je.embedding,
                       COALESCE(ARRAY_AGG(st.canonical_name) FILTER (WHERE st.canonical_name IS NOT NULL), '{}') AS skills
                FROM job_postings jp
                JOIN job_embeddings je ON jp.job_id = je.job_id
                LEFT JOIN job_skills js ON jp.job_id = js.job_id
                LEFT JOIN skills_taxonomy st ON js.skill_id = st.skill_id
                GROUP BY jp.job_id, je.embedding;
                """
            )
            rows = cur.fetchall()
    finally:
        conn.close()

    scored_jobs = []
    track_scores = defaultdict(list)

    for r in rows:
        if exp_filter and exp_filter.lower() not in (r["experience_level"] or "").lower():
            continue
        job_skills = set(r["skills"])
        job_vec = np.asarray(r["embedding"], dtype=float)
        score = compute_hybrid_score(cv_vec, job_vec, cv_skills, job_skills)
        track_scores[r["career_track"]].append(score)
        scored_jobs.append({
            "job_id": r["job_id"],
            "title": r["title"],
            "company_name": r["company_name"],
            "source_url": r["source_url"],
            "career_track": r["career_track"],
            "experience_level": r["experience_level"],
            "work_type": r["work_type"],
            "match_score": score,
            "matched_skills": sorted(list(cv_skills.intersection(job_skills))),
            "extracted_skills": list(job_skills)
        })

    scored_jobs.sort(key=lambda x: x["match_score"], reverse=True)
    ranked_tracks = sorted(
        [{"career_track": t, "compatibility_score": round(float(np.mean(s)), 2)} for t, s in track_scores.items()],
        key=lambda x: x["compatibility_score"],
        reverse=True
    )[:3]

    top_track = ranked_tracks[0]["career_track"] if ranked_tracks else "Software Engineering"
    top_score = ranked_tracks[0]["compatibility_score"] if ranked_tracks else 0.0
    fit_tier = classify_fit_tier(top_score)
    top_track_jobs = [j for j in scored_jobs if j["career_track"] == top_track]
    skill_gaps = diagnose_skill_gaps(cv_skills, top_track_jobs)

    # Log anonymized candidate profile for Recruiter Near-Fit Portal
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO candidate_profiles (top_track, top_score, fit_category, extracted_skills)
                VALUES (%s, %s, %s, %s::jsonb);
                """,
                (top_track, top_score, fit_tier, json.dumps(sorted(list(cv_skills))))
            )
        conn.commit()
    finally:
        conn.close()

    return {
        "fit_category": fit_tier,
        "extracted_skills": sorted(list(cv_skills)),
        "top_career_tracks": ranked_tracks,
        "skill_gaps": skill_gaps,
        "matched_vacancies": scored_jobs[:10]
    }
