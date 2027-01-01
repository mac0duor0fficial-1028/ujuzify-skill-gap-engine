from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from api.routes import auth_routes, ingestion_routes, screening_routes, analytics_routes, graduate_routes

app = FastAPI(
    title="Ujuzify: Kenyan Computing Career Path & Skill-Gap Engine",
    version="1.0.0"
)

app.include_router(auth_routes.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(ingestion_routes.router, prefix="/api/jobs", tags=["Job Ingestion"])
app.include_router(screening_routes.router, prefix="/api/recruiter", tags=["Recruiter Screening"])
app.include_router(analytics_routes.router, prefix="/api/analytics", tags=["Market Analytics"])
app.include_router(graduate_routes.router, prefix="/api/graduate", tags=["Graduate Diagnostics"])

app.mount("/static", StaticFiles(directory="frontend/static"), name="static")

@app.get("/")
def serve_graduate_dashboard():
    return FileResponse("frontend/index.html")

@app.get("/login.html")
def serve_login_page():
    return FileResponse("frontend/login.html")

@app.get("/recruiter_dashboard.html")
def serve_recruiter_dashboard():
    return FileResponse("frontend/recruiter_dashboard.html")
