# database/seed_taxonomy.py
import json
from pathlib import Path
from database.connection import get_db_connection

def seed_taxonomy():
    taxonomy_path = Path("config/skills_taxonomy.json")
    records = json.loads(taxonomy_path.read_text(encoding="utf-8"))
    conn = get_db_connection()
    try:
        with conn.cursor() as cur:
            for item in records:
                cur.execute(
                    """
                    INSERT INTO skills_taxonomy (canonical_name, category, aliases)
                    VALUES (%s, %s, %s::jsonb)
                    ON CONFLICT (canonical_name)
                    DO UPDATE SET category = EXCLUDED.category, aliases = EXCLUDED.aliases;
                    """,
                    (item["canonical_name"], item["category"], json.dumps(item["aliases"]))
                )
        conn.commit()
        print(f"Seeded {len(records)} canonical Kenyan ICT skills successfully.")
    finally:
        conn.close()

if __name__ == "__main__":
    seed_taxonomy()

