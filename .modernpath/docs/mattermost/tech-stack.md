# Tech stack

Summary of technologies reflected in this repository. Verify versions in `server/go.mod`, `webapp/package.json`, and `api/package.json` when precision matters.

## Languages

- Go (server, `mmctl`, tools)
- TypeScript / JavaScript (webapp workspaces)
- YAML / JSON (config, OpenAPI sources)
- Markdown / Bash (docs and scripts)

## Data & storage

- PostgreSQL (primary persistence; MySQL supported in parts of the tree)
- Redis (caching and session-related usage where configured)
- sqlx, Squirrel (server data access)

## Application & UI

- Gorilla Mux (HTTP routing on the server)
- React, Redux (web client under `webapp/`)
- Node.js (webapp and `api/` doc toolchain)

## Messaging & real-time

- WebSockets (real-time events to clients)

## Search

- Elasticsearch / OpenSearch (enterprise indexing; see enterprise packages)

## Integrations & AI (optional / product-dependent)

- Plugin framework (`server/public/plugin`, `pluginapi`)
- Multiple LLM providers may appear in product or plugin contexts (see codebase and license)

## Observability

- Structured logging (`mlog` types in `server/public/shared/mlog`)
- Telemetry service, metrics (including enterprise metrics where licensed)
- Sentry and Prometheus may be used in deployments (see ops docs and config)
