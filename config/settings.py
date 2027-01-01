import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    POSTGRES_HOST: str = os.getenv("POSTGRES_HOST", "db")
    POSTGRES_PORT: int = int(os.getenv("POSTGRES_PORT", "5432"))
    POSTGRES_DB: str = os.getenv("POSTGRES_DB", "ujuzify_db")
    POSTGRES_USER: str = os.getenv("POSTGRES_USER", "ujuzify_user")
    POSTGRES_PASSWORD: str = os.getenv("POSTGRES_PASSWORD", "ujuzify_pass")

    BRIGHTERMONDAY_BASE_URL: str = os.getenv("BRIGHTERMONDAY_BASE_URL", "https://brightermonday.co.ke")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "jkuat_ujuzify_defense_secret_2027")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    RECRUITER_USERNAME: str = os.getenv("RECRUITER_USERNAME", "recruiter@brightermonday.co.ke")
    RECRUITER_PASSWORD: str = os.getenv("RECRUITER_PASSWORD", "ujuzify2027")

    SEMANTIC_WEIGHT: float = 0.60
    OVERLAP_WEIGHT: float = 0.40
    SBERT_MODEL_NAME: str = "all-MiniLM-L6-v2"

settings = Settings()
