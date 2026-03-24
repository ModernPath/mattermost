# Specification: Development Environment Setup - AI Organizational Memory

## 1. Overview
This specification outlines the configuration and tooling required to develop the AI-powered "Organizational Memory" system for Mattermost. The environment is designed to support a Go-based backend, a TypeScript-based integration layer, and a data stack including PostgreSQL with `pgvector`.

## 2. Prerequisites & Core Tooling
The development environment must mirror the existing Mattermost architecture, which utilizes a layered Go backend and a contract-first API design as documented in **Mattermost Codebase: Overall Structure**.

### 2.1 System Requirements
- **Operating System**: Linux (Ubuntu 22.04+ recommended) or macOS.
- **Go**: Version 1.21+ (Matches `server/go.mod` patterns).
- **Node.js**: Version 18.x (LTS) with `npm` or `yarn` (Matches `api/package.json`).
- **Docker & Docker Compose**: For containerized infrastructure (Postgres, Redis, Mattermost).
- **Make**: For executing build pipelines and code generation (Referenced in `CONTRIBUTING.md`).

### 2.2 Required CLI Tools
- **Mockery**: For generating interface mocks (Configured via `.mockery.yaml`).
- **golangci-lint**: For Go linting.
- **Prettier**: For TypeScript/JSON formatting (Configured via `.prettierrc.json`).
- **kubectl/Helm**: For local Kubernetes-like testing (Matches "Deployment & Infrastructure" section).

## 3. Local Infrastructure (Docker Compose)
A `docker-compose.dev.yml` must be created to orchestrate the following services:

| Service | Image | Purpose |
| :--- | :--- | :--- |
| **Mattermost** | `mattermost/mattermost-enterprise-edition` | Source of chat data and UI host. |
| **PostgreSQL** | `ankane/pgvector:latest` | Stores relational data and vector embeddings. |
| **Redis** | `redis:7-alpine` | Job queuing and WebSocket state. |
| **LocalAI / Ollama** | `localai/localai` | (Optional) Local LLM execution for offline development. |

## 4. Environment Configuration
Create a `.env.example` file in the project root with the following variables:

```bash
# Mattermost Integration
MM_URL=http://localhost:8065
MM_BOT_TOKEN=your_bot_token_here
MM_WSS_URL=ws://localhost:8065/api/v4/websocket

# Database (pgvector)
DB_CONNECTION_STRING=postgres://mmuser:mostest@localhost:5432/mattermost_ai?sslmode=disable

# AI Providers
LLM_PROVIDER=openai # or anthropic, azure, bedrock
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=xpk-...

# Processing Pipeline
WORKER_CONCURRENCY=5
EMBEDDING_MODEL=text-embedding-3-small
```

## 5. Development Workflow Patterns
The project will follow the established patterns identified in the **Code Structure: Mattermost Mattermost** research:

1.  **Broker Pattern**: Implement an `LLMBroker` similar to the `SearchEngine Broker` in `files/server/platform/services/searchengine/searchengine.go` to switch between AI providers (OpenAI, Anthropic).
2.  **Interface Segregation**: Define core logic in `server/enterprise/ai/interfaces` to allow for mockable testing, following the convention in `server/einterfaces`.
3.  **Contract-First API**: New AI endpoints must be defined in YAML within `api/v4/source/` before implementation, ensuring consistency with `api/v4/source/`.

## 6. Acceptance Criteria
- [ ] **Infrastructure Up**: `docker-compose up` initializes Mattermost, Postgres (with `pgvector` extension), and Redis without errors.
- [ ] **Database Schema**: Running the migration tool creates tables for `threads`, `summaries`, and `embeddings` (using `vector` type).
- [ ] **Tooling Validation**: `make lint` and `make test` execute successfully on the boilerplate code.
- [ ] **Connectivity**: A sample Go script can successfully authenticate with the local Mattermost instance via Personal Access Token (PAT).
- [ ] **Mock Generation**: Running `make mocks` successfully updates files in `server/enterprise/ai/mocks/` based on new interfaces.

## 7. Test Cases

| Test Case ID | Scenario | Expected Outcome |
| :--- | :--- | :--- |
| **TC-DEV-01** | Verify `pgvector` extension | `SELECT * FROM pg_extension WHERE extname = 'vector';` returns 1 row. |
| **TC-DEV-02** | Mattermost WebSocket Link | Backend logs "Connected to Mattermost WebSocket" upon startup. |
| **TC-DEV-03** | LLM Provider Switch | Changing `LLM_PROVIDER` in `.env` triggers the correct Broker registration (verified via startup logs). |
| **TC-DEV-04** | API Spec Validation | `npm run lint-api` (using `@redocly/cli`) passes for new AI endpoint definitions. |

## 8. File References
### Existing Files to Reference/Modify
- `files/server/go.mod`: Reference for Go version and dependency management.
- `files/CONTRIBUTING.md`: Reference for standard `make` commands and workflow.
- `files/api/package.json`: Reference for Node/API tooling (Redocly, Swagger).
- `files/.mockery.yaml`: Modify to include new AI interface paths for code generation.
- `files/server/platform/services/searchengine/searchengine.go`: Reference for implementing the Broker pattern for LLMs.

### New Files to Create
- `docker-compose.dev.yml`: Local infrastructure definition.
- `.env.example`: Template for environment-specific configurations.
- `Makefile`: Project-specific build and automation commands.
- `server/enterprise/ai/interfaces/ai_interface.go`: Initial interface definitions.

## 9. Dependencies
1.  **Pre-requisite**: Access to Mattermost Enterprise Developer license (or use of Team Edition for basic dev).
2.  **Post-requisite**: Completion of the "Database Schema Design" specification before full pipeline implementation.

## 10. Verification Steps
1.  Clone the repository and run `cp .env.example .env`.
2.  Execute `docker-compose up -d`.
3.  Run `make init` to install Go and Node dependencies.
4.  Run `make db-migrate` to set up the `pgvector` tables.
5.  Execute `go run ./cmd/server` and verify the log output shows successful connection to both Postgres and the Mattermost WebSocket.

## 11. Sources
- `files/server/channels/app/platform` — Core application logic layer reference.
- `files/server/platform/services/searchengine/searchengine.go` — Implementation of the Broker pattern used for search (to be mirrored for AI).
- `files/api/package.json` — Node-based API tooling and linting configuration.
- `files/CONTRIBUTING.md` — Guidelines for the development workflow and tool usage.
- `files/e2e-tests/playwright/.prettierrc.json` — Coding style and formatting standards.
- `files/server/enterprise/local_imports.go` — Pattern for importing enterprise-level modules.
- **Mattermost Codebase: Overall Structure** — Analysis document detailing the layered architecture.
- **Overview: Data Access Layer** — Analysis document detailing the repository pattern and SQL stores.