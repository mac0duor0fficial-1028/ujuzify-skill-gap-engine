# core_nlp/gap_analyzer.py
from collections import Counter

LEARNING_MILESTONES = {
    "docker": "Containerize a FastAPI + PostgreSQL REST microservice using a multi-service docker-compose.yml.",
    "postgresql": "Design a normalized relational schema with foreign keys, B-tree indexes, and parameterized SQL queries.",
    "mpesa_daraja": "Build a Safaricom Daraja API STK Push callback handler in Python and test via sandbox webhooks.",
    "aws": "Deploy a containerized Linux web API on an AWS EC2 instance with environment secret management.",
    "git": "Maintain a feature-branch GitHub workflow with pull requests and automated pytest CI checks.",
    "react": "Build a responsive single-page dashboard consuming JSON REST APIs with interactive state filtering."
}

def diagnose_skill_gaps(cv_skills: set[str], top_track_jobs: list[dict]) -> list[dict]:
    demand_counter = Counter()
    total_jobs = max(len(top_track_jobs), 1)
    for job in top_track_jobs:
        for skill in job.get("extracted_skills", []):
            demand_counter[skill] += 1

    gaps = []
    for skill, freq in demand_counter.most_common():
        if skill not in cv_skills:
            gaps.append({
                "missing_skill": skill,
                "market_demand_pct": round((freq / total_jobs) * 100, 1),
                "recommended_milestone": LEARNING_MILESTONES.get(
                    skill, f"Build a practical portfolio module demonstrating {skill} integration."
                )
            })
    return gaps[:8]
