import pytest
import numpy as np
from core_nlp.cv_parser import redact_pii, extract_cv_text
from core_nlp.skill_extractor import KenyanICTSkillExtractor
from core_nlp.hybrid_matcher import compute_hybrid_score, classify_fit_tier

def test_invalid_mime_http400():
    with pytest.raises(ValueError, match="Unsupported file format"):
        extract_cv_text(b"MZ_FAKE_EXE_BYTES", "malware.exe")

def test_pii_redaction():
    sample = "Contact Macphalen at macphalen@example.com or +254 712 345 678."
    redacted = redact_pii(sample)
    assert "[REDACTED_EMAIL]" in redacted
    assert "[REDACTED_PHONE]" in redacted

def test_canonical_alias_normalization():
    extractor = KenyanICTSkillExtractor()
    skills = extractor.extract_canonical_skills("Built ReactJS frontend with Postgres and M-Pesa Daraja API.")
    assert {"react", "postgresql", "mpesa_daraja"}.issubset(skills)

def test_fit_tier_routing():
    assert classify_fit_tier(88.5) == "Strong Fit"
    assert classify_fit_tier(76.2) == "Near-Fit"
    assert classify_fit_tier(61.0) == "Upskilling Recommended"

def test_zero_division_protection():
    v = np.ones(384)
    score = compute_hybrid_score(v, v, {"python"}, set())
    assert 0.0 <= score <= 100.0
