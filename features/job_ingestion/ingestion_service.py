from database.connection import get_db_connection
from database.seed_taxonomy import seed_taxonomy
from core_nlp.skill_extractor import KenyanICTSkillExtractor
from core_nlp.embedder import encode_text
from features.job_ingestion.brightermonday_scraper import fetch_sample_or_live_jobs

def ingest_jobs(jobs: list[dict]) -> int:
    seed_taxonomy()
    extractor = KenyanICTSkillExtractor()
    conn = get_db_connection()
    inserted = 0
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT skill_id, canonical_name FROM skills_taxonomy;")
            skill_map = {row["canonical_name"]: row["skill_id"] for row in cur.fetchall()}

            for job in jobs:
                cur.execute(
                    """
                    INSERT INTO job_postings (
                        source_name, source_url, title, company_name, career_track,
                        experience_level, work_type, responsibilities, qualifications
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (source_url) DO UPDATE SET
                        title = EXCLUDED.title,
                        career_track = EXCLUDED.career_track,
                        experience_level = EXCLUDED.experience_level,
                        work_type = EXCLUDED.work_type,
                        responsibilities = EXCLUDED.responsibilities,
                        qualifications = EXCLUDED.qualifications
                    RETURNING job_id;
                    """,
                    (
                        job.get("source_name", "BrighterMonday Kenya"),
                        job["source_url"],
                        job["title"],
                        job.get("company_name"),
                        job["career_track"],
                        job.get("experience_level", "Entry level"),
                        job.get("work_type", "Full Time"),
                        job.get("responsibilities", ""),
                        job.get("qualifications", "")
                    )
                )
                job_id = cur.fetchone()["job_id"]
                full_text = f"{job['title']} {job.get('responsibilities', '')} {job.get('qualifications', '')}"
                extracted = extractor.extract_canonical_skills(full_text)

                cur.execute("DELETE FROM job_skills WHERE job_id = %s;", (job_id,))
                for sk in extracted:
                    if sk in skill_map:
                        cur.execute("INSERT INTO job_skills (job_id, skill_id) VALUES (%s, %s) ON CONFLICT DO NOTHING;", (job_id, skill_map[sk]))

                vec = encode_text(full_text)
                cur.execute(
                    """
                    INSERT INTO job_embeddings (job_id, embedding)
                    VALUES (%s, %s)
                    ON CONFLICT (job_id) DO UPDATE SET embedding = EXCLUDED.embedding;
                    """,
                    (job_id, vec)
                )
                inserted += 1
        conn.commit()
    finally:
        conn.close()
    return inserted

if __name__ == "__main__":
    count = ingest_jobs(fetch_sample_or_live_jobs())
    print(f"Ingested and indexed {count} BrighterMonday Kenya Software & Data postings.")
