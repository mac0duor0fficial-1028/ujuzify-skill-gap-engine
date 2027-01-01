import re
import fitz  # PyMuPDF
from docx import Document
from io import BytesIO

EMAIL_RE = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")
KE_PHONE_RE = re.compile(r"(\+?254|0)\s?[17]\d{2}[\s-]?\d{3}[\s-]?\d{3}")

def redact_pii(text: str) -> str:
    text = EMAIL_RE.sub("[REDACTED_EMAIL]", text)
    text = KE_PHONE_RE.sub("[REDACTED_PHONE]", text)
    return text

def extract_cv_text(file_bytes: bytes, filename: str) -> str:
    fname = filename.lower()
    raw_text = ""
    if fname.endswith(".pdf"):
        try:
            with fitz.open(stream=file_bytes, filetype="pdf") as doc:
                raw_text = "\n".join(page.get_text("text") for page in doc)
        except Exception as exc:
            raise ValueError("Invalid or unreadable PDF document.") from exc
    elif fname.endswith(".docx"):
        try:
            doc = Document(BytesIO(file_bytes))
            raw_text = "\n".join(p.text for p in doc.paragraphs)
        except Exception as exc:
            raise ValueError("Invalid or unreadable DOCX document.") from exc
    else:
        raise ValueError("Unsupported file format. Upload PDF or DOCX only.")

    cleaned = re.sub(r"\s+", " ", raw_text).strip()
    if len(cleaned) < 20:
        raise ValueError("Document contains insufficient readable text.")
    return redact_pii(cleaned)
