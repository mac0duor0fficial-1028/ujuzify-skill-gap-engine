# api/routes/screening_routes.py
from fastapi import APIRouter, Depends, Query
from api.routes.auth_routes import verify_recruiter_token
from database.connection import get_db_connection

router = APIRouter()

@router.get("/candidates")
def get_candidates(near_fit: bool = Query(default=False), _user=Depends(verify_recruiter_token)):
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            if near_fit:
                cur.execute("SELECT * FROM candidate_profiles WHERE top_score BETWEEN 70.0 AND 84.99 ORDER BY top_score DESC;")
            else:
                cur.execute("SELECT * FROM candidate_profiles ORDER BY top_score DESC;")
            return {"candidates": cur.fetchall()}
    finally:
        conn.close()
