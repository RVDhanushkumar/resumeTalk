import io
import pdfplumber
from docx import Document


def extract_pdf(file_bytes: bytes) -> str:
    """Extract text from a PDF file's raw bytes."""
    text_parts = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)
    return "\n".join(text_parts)


def extract_docx(file_bytes: bytes) -> str:
    """Extract text from a DOCX file's raw bytes."""
    doc = Document(io.BytesIO(file_bytes))
    return "\n".join(p.text for p in doc.paragraphs if p.text)


def extract_text(filename: str, file_bytes: bytes) -> str:
    """Dispatch to the right parser based on filename extension."""
    lower = filename.lower()
    if lower.endswith(".pdf"):
        return extract_pdf(file_bytes)
    if lower.endswith(".docx"):
        return extract_docx(file_bytes)
    raise ValueError(f"Unsupported file type: {filename}")