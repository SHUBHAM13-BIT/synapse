# Architecture

SYNAPSE starts as a modular monolith. The frontend, API, knowledge processing, and AI orchestration are separated by responsibility in the repository while the backend deploys as one application.

## Initial components

- **Frontend:** Next.js, React, and TypeScript.
- **API:** FastAPI with versioned REST endpoints under `/api/v1`.
- **Persistence:** PostgreSQL with pgvector for document chunks and embeddings; relational tables represent the knowledge graph.
- **Knowledge processing:** document extraction, chunking, embeddings, entity extraction, and evidence-linked relationships.
- **AI:** retrieval-augmented answers and bounded workflows behind provider/model interfaces.

## First vertical slice

1. Accept a supported document and persist its metadata.
2. Extract text and preserve page metadata.
3. Create chunks and embeddings.
4. Retrieve relevant chunks for a question.
5. Return an answer with source references.

Graph relationships remain candidates until supported by source evidence. Workspace access is checked by the backend for every user-owned resource.
