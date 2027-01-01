# api/routes/analytics_routes.py
from fastapi import APIRouter
from database.connection import get_db_connection

router = APIRouter()

@router.get("/skill-gaps")
def get_market_skill_demand():
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT jp.career_track, st.canonical_name AS skill, COUNT(*) AS demand_count
                FROM job_skills js
                JOIN job_postings jp ON js.job_id = jp.job_id
                JOIN skills_taxonomy st ON js.skill_id = st.skill_id
                GROUP BY jp.career_track, st.canonical_name
                ORDER BY demand_count DESC
                LIMIT 15;
                """
            )
            return {"top_demanded_skills": cur.fetchall()}
    finally:
        conn.close()
