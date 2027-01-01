import json
from pathlib import Path
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from core_nlp.skill_extractor import KenyanICTSkillExtractor
from core_nlp.embedder import encode_text
from core_nlp.hybrid_matcher import compute_hybrid_score

SAMPLE_CVS = [
    {
        "cv_id": "CV-01",
        "target_track": "Software Engineering",
        "text": "BSc IT graduate. Built Python REST APIs, PostgreSQL database schemas, and mobile payment integrations using Git.",
    },
    {
        "cv_id": "CV-02",
        "target_track": "Data Science & Analytics",
        "text": "Computer Science graduate experienced in statistical data wrangling, SQL querying, Pandas, and business dashboards.",
    },
    {
        "cv_id": "CV-03",
        "target_track": "Cloud & DevOps",
        "text": "Systems trainee skilled in Ubuntu server administration, container orchestration, bash scripting, and cloud deployment.",
    },
    {
        "cv_id": "CV-04",
        "target_track": "Software Engineering",
        "text": "Software Engineering graduate proficient in JavaScript frontend development, React components, and backend APIs.",
    },
    {
        "cv_id": "CV-05",
        "target_track": "Cybersecurity & Networking",
        "text": "Network security graduate trained in Linux hardening, vulnerability scanning, and automated Python auditing.",
    },
]


def evaluate_precision_at_5(dataset_path: str = "data/evaluation/annotated_jds.json") -> dict:
    jobs = json.loads(Path(dataset_path).read_text(encoding="utf-8"))
    extractor = KenyanICTSkillExtractor()

    job_texts = [j["text"] for j in jobs]
    tfidf = TfidfVectorizer(stop_words="english")
    tfidf_job_matrix = tfidf.fit_transform(job_texts)

    job_vectors = [np.asarray(encode_text(j["text"]), dtype=float) for j in jobs]
    job_skills_list = [extractor.extract_canonical_skills(j["text"]) for j in jobs]

    tfidf_p5_scores = []
    hybrid_p5_scores = []

    for cv in SAMPLE_CVS:
        cv_tfidf = tfidf.transform([cv["text"]])
        sims = cosine_similarity(cv_tfidf, tfidf_job_matrix).flatten()
        top5_tfidf_idx = np.argsort(sims)[::-1][:5]
        tfidf_hits = sum(1 for i in top5_tfidf_idx if jobs[i]["career_track"] == cv["target_track"])
        tfidf_p5_scores.append(tfidf_hits / 5.0)

        cv_vec = np.asarray(encode_text(cv["text"]), dtype=float)
        cv_skills = extractor.extract_canonical_skills(cv["text"])
        scored = [
            (i, compute_hybrid_score(cv_vec, job_vectors[i], cv_skills, job_skills_list[i]))
            for i in range(len(jobs))
        ]
        scored.sort(key=lambda x: x[1], reverse=True)
        top5_hybrid_idx = [idx for idx, _ in scored[:5]]
        hybrid_hits = sum(1 for i in top5_hybrid_idx if jobs[i]["career_track"] == cv["target_track"])
        hybrid_p5_scores.append(hybrid_hits / 5.0)

    return {
        "tfidf_baseline_precision_at_5": round(float(np.mean(tfidf_p5_scores)), 3),
        "ujuzify_hybrid_precision_at_5": round(float(np.mean(hybrid_p5_scores)), 3),
        "improvement_delta": round(float(np.mean(hybrid_p5_scores) - np.mean(tfidf_p5_scores)), 3),
    }


if __name__ == "__main__":
    res = evaluate_precision_at_5()
    print("=== Ujuzify vs. TF-IDF Recommendation Relevance Benchmark ===")
    for k, v in res.items():
        print(f"{k}: {v}")
    assert res["ujuzify_hybrid_precision_at_5"] > res["tfidf_baseline_precision_at_5"]
