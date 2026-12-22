# SYNAPSE

Connect Ideas. Discover Intelligence.

SYNAPSE is a personal knowledge intelligence platform for turning documents and notes into an evidence-backed, searchable knowledge graph.

## MVP direction

The first release is a modular monolith with a Next.js frontend, a FastAPI backend, and PostgreSQL with pgvector. The initial vertical slice will prioritize document ingestion, semantic retrieval, cited answers, and evidence-linked graph relationships.

## Repository layout

- `frontend/` — Next.js user interface
- `backend/` — FastAPI application and API routes
- `ai_engine/` — retrieval, embeddings, and bounded AI workflows
- `knowledge_engine/` — extraction, relationships, graph building, and discovery
- `ml_engine/` — similarity and clustering utilities
- `infrastructure/` — local and deployment configuration
- `docs/` — architecture and development notes

## Backend quick start

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API health check is available at `http://localhost:8000/api/v1/health`; interactive API documentation is at `http://localhost:8000/docs`.

## Configuration

Copy `.env.example` to `.env` when configuring local services. Keep credentials out of source control.

## Product constraints

- Cite source documents and pages for answers when evidence is available.
- Treat semantic similarity as a candidate signal, not proof of a relationship.
- Keep workspace authorization on the server.
- Keep agent workflows bounded, observable, and limited to explicit tools.
- Do not present generated or placeholder results as real analysis.
