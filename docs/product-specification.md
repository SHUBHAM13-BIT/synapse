# SYNAPSE — Product and Engineering Specification

**Design system:** Chromatic Intelligence  
**Product tagline:** Connect Ideas. Discover Intelligence.  
**Document status:** Implementation specification; completed, partial, and planned behavior are called out separately.

## 1. Product vision

SYNAPSE is a private personal knowledge intelligence platform. It ingests documents and notes, retrieves evidence across them, and helps users inspect how concepts may relate. The product moves users from storing information toward understanding the relationships among their sources.

### Audience

Students, researchers, developers, knowledge workers, and people managing substantial collections of information.

### Product principles

1. Knowledge is interconnected rather than trapped in isolated folders.
2. Answers cite their supporting source passages.
3. Users control their documents and workspace.
4. Discovery is visual, interactive, and explainable.
5. Similarity is not proof of a factual relationship.
6. AI workflows are bounded and inspectable.

## 2. Scope and status

### Current foundation

- Next.js/React/TypeScript frontend shell and responsive visual system.
- FastAPI application and health endpoint.
- Local SQLite-backed document metadata and chunk persistence.
- PDF, TXT, and Markdown upload, extraction, and chunking.
- Lexical passage ranking with document and page references.

### MVP capabilities to complete

- Account and workspace management with server-enforced authorization.
- Frontend integration for upload, library listing, deletion, and cited assistant retrieval.
- PostgreSQL persistence, migrations, and pgvector embeddings for semantic retrieval.
- Evidence-backed concept and relationship extraction and graph APIs.
- Interactive graph exploration with accessible 2D fallback.
- Discovery generation, research notes, agent execution records, and analytics derived from persisted data.
- Integration, security, accessibility, performance, deployment, and documentation work.

### Explicitly out of first release

- Native mobile application.
- Public knowledge-sharing network.
- Custom foundation model.
- Unrestricted autonomous agent.
- Microservices deployment.

## 3. Core user journeys

### Ingest and ask

1. User creates or opens a private workspace.
2. User uploads PDF, TXT, or Markdown material.
3. The system validates, extracts, chunks, and indexes the content while preserving page metadata.
4. User asks a question across the workspace.
5. The system returns relevant evidence and source references; any future generated answer must remain grounded in the retrieved passages.

### Inspect a relationship

1. The system proposes a relationship between concepts.
2. Each relationship records type, confidence, status, and one or more supporting passages.
3. The user opens the source evidence from the graph.
4. Unverified candidates remain visibly distinct from accepted evidence-backed relationships.

## 4. Screen requirements

| Screen | Required product behavior | Current state |
| --- | --- | --- |
| Command Center | Workspace totals, recent activity, discoveries, quick question entry | Visual foundation; metrics not connected |
| Knowledge Library | Upload, status, metadata, filter/search, delete, document details | Backend upload/list/delete exist; UI integration pending |
| Neural Graph Explorer | Search, filter, neighborhood loading, node details, source evidence, 3D and 2D views | Empty-state foundation |
| AI Knowledge Assistant | Conversation history, grounded answers, source citations, follow-up suggestions | Retrieval API exists; UI/API and conversation persistence pending |
| Discovery Studio | Candidate connections, themes, knowledge gaps, evidence and explanations | Empty-state foundation |
| Research Studio | Structured research notes with source annotations | Visual foundation only |
| Agent Operations | Bounded workflow status, execution timeline, tools, evidence, errors, retries | Visual foundation only |
| Analytics | Counts and trends derived from workspace records | Visual foundation only |
| Settings | Account, workspace, accessibility, and provider configuration | Visual foundation only |

## 5. Design system: Chromatic Intelligence

### Visual direction

- **Liquid Chrome:** dimensional metallic surfaces reserved for important interactions and the intelligence core.
- **Quantum Editorial:** research-oriented typography, annotations, source cards, and readable evidence presentation.
- **Swiss Intelligence:** disciplined grid, sharp dividers, consistent spacing, and deliberate hierarchy.

### Color tokens

| Token | Value | Primary use |
| --- | --- | --- |
| Deep Obsidian | `#101114` | Main application background |
| Warm Ivory | `#F4F2EC` | Editorial and research surfaces |
| Soft White | `#F2EFE8` | Primary light text |
| Carbon Black | `#171717` | Text on light/metallic surfaces |
| Chrome Silver | `#D9DEE7` | Metallic controls and highlights |
| Graphite | `#555C69` | Secondary technical text |
| Laser Blue | `#5A9EFF` | Primary interaction and graph focus |
| Quantum Lime | `#C7F36B` | Limited status indicator |
| Signal Orange | `#FF5A36` | Caution or candidate status |
| Muted Lavender | `#A99ACB` | Secondary research accent |
| Cobalt Blue | `#3458FF` | Strong selected state |

Dark obsidian is the default environment. Ivory is reserved for selected research surfaces. Keep contrast readable and avoid using color alone to communicate status.

### Typography

- Sora: display and section headings.
- Inter: interface and body text.
- Instrument Serif: editorial research and discovery headlines.
- Geist Mono: technical metadata.
- JetBrains Mono: code and logs.

Typography must fall back gracefully when remote fonts are unavailable. The current frontend uses DM Sans and DM Mono as interim substitutions; replace them with the specified families or documented local equivalents.

### Layout and interaction

- Use a consistent 4/8px spacing base and align cards and section rules to a shared grid.
- Use subtle glass surfaces, thin dividers, and restrained ambient lighting.
- Keep gradients on high-value interactive controls and the intelligence core.
- Respect `prefers-reduced-motion`; make all navigation and controls keyboard accessible.
- Keep mobile navigation usable, content readable, and graph interactions available without 3D.

## 6. Architecture

Use a modular monolith for the MVP. Organize services by responsibility while deploying one backend application.

| Layer | Target technology | Responsibility |
| --- | --- | --- |
| Frontend | Next.js, React, TypeScript | Application routes and interface |
| 3D visualization | Three.js, React Three Fiber, Drei | Graph presentation and interaction |
| API | FastAPI, Pydantic | REST API, validation, authentication, authorization |
| Persistence | PostgreSQL, pgvector | User data, documents, vectors, graph, conversations |
| Processing | Python | Extraction, chunking, embeddings, indexing |
| AI orchestration | Provider abstraction; bounded workflow orchestration | Grounded answers and observable research workflows |
| Optional jobs | Redis and worker only when needed | Asynchronous ingestion and task coordination |
| Packaging | Docker | Repeatable local and deployment environments |

Do not introduce a separate graph database or microservices until the use case justifies the operational cost.

## 7. Data model

All user-owned records require a workspace boundary, ownership checks, UUID identifiers, and timestamps. PostgreSQL foreign keys and constraints enforce integrity.

| Entity | Key fields and purpose |
| --- | --- |
| users | `id`, normalized email, password hash or external auth subject |
| workspaces | `id`, `owner_id`, name |
| documents | `id`, `workspace_id`, filename, status, metadata, timestamps |
| document_chunks | `id`, `document_id`, text, embedding, page number, chunk position |
| concepts | `id`, `workspace_id`, normalized name, description |
| relationships | `id`, source/target concept, type, confidence, verification status |
| evidence | relationship/chunk links and provenance |
| conversations | `id`, `workspace_id`, title, timestamps |
| messages | conversation, role, content, source references |
| agent_runs | workspace, task, status, start/end timestamps |
| agent_events | run, event type, structured payload, timestamp |
| discoveries | workspace, title, description, evidence references, status |

Use one embedding model and a fixed vector dimension per indexed corpus. Model changes require re-embedding. Persist document and page provenance for every extracted claim or relationship.

## 8. API contract roadmap

Base path: `/api/v1`. The currently implemented API uses local storage and lexical ranking; authentication and workspace scoping are not yet implemented, so it is a local development foundation only.

### Implemented endpoints

| Method | Route | Behavior |
| --- | --- | --- |
| GET | `/health` | API health |
| POST | `/documents/upload` | Validate and index PDF, TXT, or Markdown locally |
| GET | `/documents` | List indexed local documents |
| DELETE | `/documents/{id}` | Delete a local document and chunks |
| POST | `/ai/chat` | Retrieve matching passages and source references |

### Target endpoints

| Method | Route | Behavior |
| --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | Account creation and authentication |
| GET | `/users/me` | Authenticated user profile |
| GET/POST | `/workspaces` | List and create workspaces |
| GET/POST/DELETE | `/documents` | Workspace-scoped source management |
| POST | `/documents/{id}/reprocess` | Re-run ingestion |
| GET | `/graph` | Retrieve bounded graph neighborhood |
| GET | `/graph/nodes/{id}` | Concept details and evidence |
| GET | `/graph/nodes/{id}/neighbors` | Related concepts |
| POST | `/graph/discover` | Generate relationship candidates |
| GET | `/graph/search` | Search concepts |
| POST | `/ai/chat` | Grounded answer with citations |
| POST | `/ai/research` | Run bounded research workflow |
| POST | `/ai/summarize/{id}` | Summarize a source with citations |
| POST | `/ai/discover` | Find candidate connections |
| GET | `/ai/tasks/{id}` | Task state |
| GET/POST | `/discoveries` | List or generate evidence-linked discoveries |
| GET | `/analytics/overview`, `/analytics/topics` | Workspace-derived analytics |

Never trust a client-supplied workspace ID as authorization. Validate access against the authenticated user on every operation.

## 9. Ingestion and retrieval

### Ingestion

1. Validate extension, MIME/content where feasible, size, and safe filename handling.
2. Store the source with private access controls.
3. Extract text while retaining page metadata for PDFs.
4. Chunk with stable source references and deterministic ordering.
5. Create embeddings using the configured, versioned model.
6. Persist document, chunks, vectors, and processing status.
7. Report extraction failures explicitly; do not mark empty documents indexed.

### Retrieval and answer generation

1. Embed the question with the same model used for source chunks.
2. Retrieve semantically relevant chunks; optionally combine with keyword search.
3. Send only retrieved evidence and the question to the configured model provider.
4. Validate output shape and attach source/page citations.
5. If evidence is insufficient, say so rather than inventing an answer.

The present implementation performs lexical overlap ranking and returns passages, not generated synthesis. It must remain labeled as retrieval-only until a grounded model path is implemented and evaluated.

## 10. Knowledge graph and discovery

Represent concepts as nodes and typed relationships as edges. Relationship records include confidence, status, source evidence, timestamps, and extraction provenance. Candidate and verified states are visually distinct. Co-occurrence or embedding similarity may propose candidates but cannot establish factual relationships by itself.

The 3D graph must load bounded neighborhoods, limit visible edges, use instanced rendering where suitable, and preserve responsive camera and selection interactions. A 2D graph/list view is required for accessibility and smaller devices.

## 11. Bounded research workflow

Target roles are Coordinator, Research, Connection, Verification, and Summarizer. Workflow inputs, outputs, and tools are explicit. Research retrieves workspace evidence; Connection proposes candidate links; Verification checks each claim against source passages; Summarizer returns structured findings. Persist run status and events so users can inspect execution. No unrestricted autonomous actions.

## 12. Privacy and security

- Keep secrets in environment variables or a hosting secret manager; commit only `.env.example`.
- Restrict upload size and accepted formats, use safe generated storage names, and avoid public file serving.
- Enforce authentication and workspace authorization server-side before multi-user deployment.
- Apply CORS only to configured frontend origins.
- Use secure password hashing and session/token handling when authentication is added.
- Avoid logging source contents, secrets, or unnecessary personal information.
- Define retention and deletion behavior for original files, chunks, embeddings, and derived graph records.
- Treat uploaded text as untrusted input to prompts and tools.

## 13. Quality and evaluation

Future backend tests should cover authentication and access boundaries, extraction, chunking, retrieval, persistence, and evidence linking. Frontend workflow checks should cover navigation, upload and processing states, cited assistant responses, graph keyboard access, and responsive layouts.

Evaluate retrieval precision/recall, citation coverage, answer faithfulness, entity extraction, and relationship precision using a documented dataset. Do not publish performance claims without measured results. Record actual document processing and graph interaction performance.

## 14. Delivery roadmap

1. Foundation: repository, design system, API, database, authentication, document upload and extraction.
2. Intelligence: embeddings, semantic retrieval, grounded answers, citations, concepts, relationships, graph API, bounded workflow.
3. Product experience: graph interaction, discoveries, agent activity, analytics, integration, deployment, documentation.

Prioritize a complete ingestion-to-cited-answer-to-evidence-linked-graph workflow before secondary visual polish.

## 15. Definition of done

The MVP is complete when an authenticated user can create a workspace, upload and persist documents, ask questions with grounded source citations, inspect concepts and evidence-backed graph relationships, review discoveries and bounded agent activity, and use the deployed application reliably. The system must provide a usable 2D graph alternative, enforce workspace isolation, and expose honest processing and error states.
