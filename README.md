# SYNAPSE — Chromatic Intelligence

**Connect Ideas. Discover Intelligence.**

SYNAPSE is a personal knowledge intelligence workspace that turns disconnected documents, notes, research, and ideas into searchable knowledge with source traceability. This repository contains the initial frontend and backend foundation.

## Current implementation

- Responsive Next.js interface with nine application sections and the SYNAPSE visual identity.
- FastAPI service with health, document upload/list/delete, and evidence retrieval endpoints.
- Local SQLite persistence and private local file storage for uploaded sources.
- PDF, TXT, and Markdown text extraction, chunking, and passage matching.
- Retrieval responses include source names, PDF page numbers where available, and excerpts. The current assistant does not call an LLM or claim generated answers.
- Graph, discovery, research, agent operations, analytics, and settings screens are UI foundations; their full workflows are not implemented yet.

## Requirements

- Node.js 20 or newer and npm.
- Python 3.10 or newer.

## Run locally

From the repository root, install frontend dependencies:

```powershell
cd frontend
npm install
npm run dev
```

In a second terminal, install and run the API:

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Open `http://localhost:3000` for the interface and `http://localhost:8000/docs` for interactive API documentation. The frontend currently presents the API-backed capabilities as foundations; UI-to-API integration is still required.

## Render deployment

The root `render.yaml` defines a free frontend web service and a free API web service. Free services use ephemeral local filesystems: uploaded documents and the SQLite database can be lost when the API restarts or redeploys. Use managed PostgreSQL and durable object storage (or an appropriately sized paid persistent disk) before storing important or user-facing data. The API is currently a development foundation without authentication or workspace authorization; this deployment is not production-ready.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/v1/health` | Service health |
| POST | `/api/v1/documents/upload` | Upload a PDF, TXT, or Markdown document |
| GET | `/api/v1/documents` | List indexed documents and chunk counts |
| DELETE | `/api/v1/documents/{document_id}` | Delete a document and its chunks |
| POST | `/api/v1/ai/chat` | Retrieve source passages relevant to a question |

## Configuration and data

`.env.example` lists planned service configuration. The current local API uses `SYNAPSE_DATA_DIR` to optionally override its data location. By default, uploads and SQLite data are written under `backend/data/`; this directory is excluded from Git.

## Product and engineering specification

See [Product and Engineering Specification](docs/product-specification.md) for product principles, screen requirements, design system, system architecture, data model, API roadmap, privacy constraints, and acceptance criteria. See [Architecture Notes](docs/architecture.md) for the initial vertical-slice architecture.

## Security and product principles

- Never commit secrets, uploaded documents, or the local database.
- Validate file type and size at upload boundaries.
- Enforce workspace ownership in the backend before adding multi-user support.
- Cite source passages for knowledge answers; do not present unsupported claims as fact.
- Treat semantic similarity as a candidate signal, not evidence that a factual relationship exists.
- Keep research agents bounded, observable, and restricted to explicit tools.

## License

No license has been selected yet. Until one is added, all rights are reserved by the author.
