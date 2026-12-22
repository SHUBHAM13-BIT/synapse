import os
import re
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path

import fitz
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = Path(os.getenv("SYNAPSE_DATA_DIR", ROOT / "data"))
FILES_DIR = DATA_DIR / "documents"
DB_PATH = DATA_DIR / "synapse.sqlite3"
MAX_UPLOAD_BYTES = 15 * 1024 * 1024
ALLOWED_TYPES = {".pdf", ".txt", ".md"}

app = FastAPI(title="SYNAPSE API", description="Personal knowledge intelligence API", version="0.1.0", openapi_url="/api/v1/openapi.json", docs_url="/docs")
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
if not frontend_url.startswith(("http://", "https://")):
    frontend_url = f"https://{frontend_url}"
app.add_middleware(CORSMiddleware, allow_origins=[frontend_url], allow_credentials=True, allow_methods=["GET", "POST", "DELETE"], allow_headers=["Authorization", "Content-Type"])


def connect() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


@app.on_event("startup")
def initialize() -> None:
    FILES_DIR.mkdir(parents=True, exist_ok=True)
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS documents (id TEXT PRIMARY KEY, filename TEXT NOT NULL, created_at TEXT NOT NULL, status TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS chunks (id TEXT PRIMARY KEY, document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE, page_number INTEGER, content TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS chunks_document_idx ON chunks(document_id);
        """)


def extract_pages(path: Path, suffix: str) -> list[tuple[int | None, str]]:
    if suffix == ".pdf":
        with fitz.open(path) as pdf:
            return [(index + 1, page.get_text().strip()) for index, page in enumerate(pdf) if page.get_text().strip()]
    return [(None, path.read_text(encoding="utf-8", errors="replace").strip())]


def chunk_text(text: str, size: int = 900, overlap: int = 120) -> list[str]:
    words = text.split()
    if not words:
        return []
    result = []
    start = 0
    while start < len(words):
        end = min(start + size, len(words))
        result.append(" ".join(words[start:end]))
        if end == len(words):
            break
        start = max(end - overlap, start + 1)
    return result


@app.get("/api/v1/health", tags=["system"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "synapse-api"}


@app.post("/api/v1/documents/upload", tags=["documents"])
async def upload_document(file: UploadFile = File(...)) -> dict:
    filename = Path(file.filename or "").name
    suffix = Path(filename).suffix.lower()
    if suffix not in ALLOWED_TYPES:
        raise HTTPException(415, "Supported formats: PDF, TXT and Markdown.")
    payload = await file.read(MAX_UPLOAD_BYTES + 1)
    if len(payload) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Files must be 15 MB or smaller.")
    identifier = str(uuid.uuid4())
    path = FILES_DIR / f"{identifier}{suffix}"
    path.write_bytes(payload)
    try:
        pages = extract_pages(path, suffix)
        chunks = [(page, part) for page, text in pages for part in chunk_text(text)]
        if not chunks:
            raise HTTPException(422, "No readable text was found in this document.")
        created_at = datetime.now(timezone.utc).isoformat()
        with connect() as db:
            db.execute("INSERT INTO documents VALUES (?, ?, ?, ?)", (identifier, filename, created_at, "indexed"))
            db.executemany("INSERT INTO chunks VALUES (?, ?, ?, ?)", [(str(uuid.uuid4()), identifier, page, text) for page, text in chunks])
        return {"id": identifier, "filename": filename, "status": "indexed", "chunk_count": len(chunks), "created_at": created_at}
    except Exception:
        path.unlink(missing_ok=True)
        raise


@app.get("/api/v1/documents", tags=["documents"])
def list_documents() -> list[dict]:
    with connect() as db:
        return [dict(row) for row in db.execute("SELECT d.id, d.filename, d.created_at, d.status, COUNT(c.id) AS chunk_count FROM documents d LEFT JOIN chunks c ON c.document_id=d.id GROUP BY d.id ORDER BY d.created_at DESC")]


@app.delete("/api/v1/documents/{document_id}", tags=["documents"])
def delete_document(document_id: str) -> dict[str, str]:
    with connect() as db:
        row = db.execute("SELECT id FROM documents WHERE id=?", (document_id,)).fetchone()
        if row is None:
            raise HTTPException(404, "Document not found.")
        db.execute("DELETE FROM documents WHERE id=?", (document_id,))
    for path in FILES_DIR.glob(f"{document_id}.*"):
        path.unlink(missing_ok=True)
    return {"status": "deleted", "id": document_id}


class Question(BaseModel):
    question: str = Field(min_length=2, max_length=2000)


def terms(text: str) -> set[str]:
    return {word for word in re.findall(r"[a-zA-Z0-9_]{3,}", text.lower()) if word not in {"the", "and", "for", "that", "with", "from", "this", "are", "was", "how", "what"}}


@app.post("/api/v1/ai/chat", tags=["assistant"])
def answer_question(request: Question) -> dict:
    query_terms = terms(request.question)
    if not query_terms:
        raise HTTPException(422, "Add a few specific terms to your question.")
    with connect() as db:
        rows = db.execute("SELECT c.id AS chunk_id, c.content, c.page_number, d.id AS document_id, d.filename FROM chunks c JOIN documents d ON d.id=c.document_id").fetchall()
    ranked = sorted(((len(query_terms & terms(row["content"])), row) for row in rows), key=lambda item: item[0], reverse=True)
    selected = [(score, row) for score, row in ranked[:4] if score > 0]
    if not selected:
        return {"answer": "I couldn't find matching evidence in your indexed sources. Try different terms or add a relevant document.", "sources": [], "answer_type": "retrieval_only"}
    excerpts = []
    sources = []
    for _, row in selected:
        sentence_list = re.split(r"(?<=[.!?])\s+", row["content"])
        matching = [sentence.strip() for sentence in sentence_list if query_terms & terms(sentence)]
        excerpt = " ".join(matching[:2]) or row["content"][:500]
        excerpts.append(excerpt[:700])
        sources.append({"document_id": row["document_id"], "document": row["filename"], "page": row["page_number"], "chunk_id": row["chunk_id"], "excerpt": excerpt[:700]})
    return {"answer": "Here are the passages most relevant to your question. This response is retrieval-based; it does not make claims beyond the cited text.", "evidence": excerpts, "sources": sources, "answer_type": "retrieval_only"}
