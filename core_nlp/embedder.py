import numpy as np
from sentence_transformers import SentenceTransformer
from config.settings import settings

_model: SentenceTransformer | None = None

def get_embedder() -> SentenceTransformer:
    global _model
    if _model is None:
        _model = SentenceTransformer(settings.SBERT_MODEL_NAME)
    return _model

def encode_text(text: str) -> list[float]:
    model = get_embedder()
    vec = model.encode(text, normalize_embeddings=True)
    return np.asarray(vec, dtype=float).tolist()
