# Quick reference — repository map

One-page orientation for **where code lives**. Pair with [GLOSSARY.md](GLOSSARY.md) for terminology.

## Top-level areas

| Path | Role |
|------|------|
| `server/` | Go monolith: HTTP API, app logic, stores, jobs, `public` module, enterprise packages |
| `server/channels/api4/` | REST API v4 handlers (runtime) |
| `server/channels/app/` | Business logic, notification pipeline, integration with platform |
| `server/channels/store/` | Store interfaces, SQL implementation, layers, tests |
| `server/channels/jobs/` | Background workers and schedulers |
| `server/channels/web/` | Server-rendered web entry and static handling as applicable |
| `server/platform/` | Shared services: filestore, cache, mail, remote cluster, telemetry, etc. |
| `server/public/` | **Public** Go module: `model`, `plugin`, `pluginapi`, shared utils |
| `server/config/` | Server configuration loading and migrations |
| `server/enterprise/` | Enterprise-only backends (search, metrics, export, …) |
| `server/cmd/mattermost/` | Server binary |
| `server/cmd/mmctl/` | `mmctl` CLI |
| `webapp/` | Web client monorepo: `channels` app + `platform` packages (Redux client, components) |
| `api/` | **OpenAPI** YAML sources and build for developer.mattermost.com API reference |
| `e2e-tests/` | Cypress and Playwright suites |
| `tools/` | Dev tooling (e.g. `mmgotool` for i18n checks) |

## Request path (simplified)

```text
Client → api4 handler → app / permissions → store (→ cache / search / SQL)
                    ↘ WebSocket → PlatformService hub → WebConn
```

## Documentation entry points

| Need | Open |
|------|------|
| Feature-oriented | [capabilities/INDEX.md](capabilities/INDEX.md) |
| Component boundaries | [subsystems/INDEX.md](subsystems/INDEX.md) |
| How code is structured | [patterns/INDEX.md](patterns/INDEX.md) |
| Generated deep dive | [docs/INDEX.md](docs/INDEX.md) |
