import json
from pathlib import Path
from core_nlp.skill_extractor import KenyanICTSkillExtractor


def evaluate_ner(dataset_path: str = "data/evaluation/annotated_jds.json") -> dict:
    records = json.loads(Path(dataset_path).read_text(encoding="utf-8"))
    extractor = KenyanICTSkillExtractor()

    tp = fp = fn = 0
    for item in records:
        gold = set(item["gold_skills"])
        pred = extractor.extract_canonical_skills(item["text"])
        tp += len(pred.intersection(gold))
        fp += len(pred - gold)
        fn += len(gold - pred)

    precision = tp / (tp + fp) if (tp + fp) else 0.0
    recall = tp / (tp + fn) if (tp + fn) else 0.0
    f1 = (2 * precision * recall / (precision + recall)) if (precision + recall) else 0.0

    return {
        "samples": len(records),
        "precision": round(precision, 3),
        "recall": round(recall, 3),
        "f1_score": round(f1, 3),
        "target_threshold": 0.800,
        "passed": f1 >= 0.800,
    }


if __name__ == "__main__":
    results = evaluate_ner()
    print("=== Ujuzify NER Skill Extraction Benchmark ===")
    for k, v in results.items():
        print(f"{k}: {v}")
    assert results["passed"], f"F1-Score {results['f1_score']} fell below 0.800 target"
