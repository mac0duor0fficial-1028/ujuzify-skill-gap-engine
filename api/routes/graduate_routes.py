from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from features.graduate_portal.graduate_service import analyze_graduate_cv

router = APIRouter()

@router.post("/analyze-cv")
async def analyze_cv_endpoint(
    file: UploadFile = File(...),
    experience_level: str | None = Form(default=None)
):
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 5 MB upload ceiling.")
    try:
        return analyze_graduate_cv(content, file.filename or "resume.pdf", experience_level)
    except ValueError as err:
        raise HTTPException(status_code=400, detail=str(err)) from err
