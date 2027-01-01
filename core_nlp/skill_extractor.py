import json
from pathlib import Path
import spacy

class KenyanICTSkillExtractor:
    def __init__(self, taxonomy_records: list[dict] | None = None):
        if taxonomy_records is None:
            taxonomy_records = json.loads(Path("config/skills_taxonomy.json").read_text(encoding="utf-8"))
        self.nlp = spacy.blank("en")
        ruler = self.nlp.add_pipe("entity_ruler")
        patterns = []
        for row in taxonomy_records:
            canonical = row["canonical_name"]
            canon_tokens = [{"LOWER": tok.lower()} for tok in canonical.replace("_", " ").split()]
            patterns.append({"label": "ICT_SKILL", "pattern": canon_tokens, "id": canonical})
            for alias in row.get("aliases", []):
                tokens = [{"LOWER": tok.lower()} for tok in alias.split()]
                patterns.append({"label": "ICT_SKILL", "pattern": tokens, "id": canonical})
        ruler.add_patterns(patterns)

    def extract_canonical_skills(self, text: str) -> set[str]:
        doc = self.nlp(text)
        return {ent.ent_id_ for ent in doc.ents if ent.label_ == "ICT_SKILL"}
