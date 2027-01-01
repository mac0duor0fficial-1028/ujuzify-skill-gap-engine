# api/routes/ingestion_routes.py
import io
import pandas as pd
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from api.routes.auth_routes import verify_recruiter_token
from features.job_ingestion.brightermonday_scraper import fetch_sample_or_live_jobs, classify_computing_track
from features.job_ingestion.ingestion_service import ingest_jobs

router = APIRouter()

@router.post("/sync-bm")
def sync_brightermonday(_user=Depends(verify_recruiter_token)):
    count = ingest_jobs(fetch_sample_or_live_jobs())
    return {"status": "success", "ingested_count": count}

@router.post("/upload-csv")
async def upload_jobs_csv(file: UploadFile = File(...), _user=Depends(verify_recruiter_token)):
    raw = await file.read()
    df = pd.read_csv(io.BytesIO(raw))
    if "title" not in df.columns:
        raise HTTPException(status_code=422, detail="CSV missing required 'title' column.")
    records = []
    for idx, row in df.iterrows():
        title = str(row["title"])
        records.append({
            "source_name": "BrighterMonday Recruiter CSV",
            "source_url": str(row.get("source_url", f"https://brightermonday.co.ke{idx}-{title[:15]}")),
            "title": title,
            "company_name": str(row.get("company_name", "Partner Employer")),
            "career_track": classify_computing_track(title),
            "experience_level": str(row.get("experience_level", "Entry level")),
            "work_type": str(row.get("work_type", "Full Time")),
            "responsibilities": str(row.get("responsibilities", "")),
            "qualifications": str(row.get("qualifications", ""))
        })
    count = ingest_jobs(records)
    return {"status": "success", "ingested_count": count}
