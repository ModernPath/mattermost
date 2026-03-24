# Subsystems index

Tier 2 subsystem definitions under [.modernpath/docs/mattermost/subsystems/](.). Each file summarizes boundaries, primary code locations, and relationships to capabilities.

| Subsystem | Layer | Summary |
|-----------|-------|---------|
| [api-specifications](api-specifications.md) | interface | REST handler contracts and HTTP surface (runtime) |
| [channels-core](channels-core.md) | application | Business logic: users, teams, channels, posts; `api4`, `app` |
| [configuration](configuration.md) | infrastructure | Server config load, env, migrations (`server/config`) |
| [data-access-layer](data-access-layer.md) | persistence | SQL store, search layer, cache layers, mocks |
| [e2e-testing](e2e-testing.md) | testing | Playwright/Cypress suites and test harnesses |
| [enterprise-features](enterprise-features.md) | enterprise | ES/OpenSearch backends, compliance, message export |
| [job-scheduler](job-scheduler.md) | application | Background jobs and workers (`server/channels/jobs`) |
| [mmctl-cli](mmctl-cli.md) | tooling | Command-line client for operators (`server/cmd/mmctl`) |
| [notifications](notifications.md) | application | Email, push, in-app notification pipelines |
| [openapi-api-reference](openapi-api-reference.md) | interface | Published OpenAPI YAML and build (`api/`), separate from Go handlers |
| [other](other.md) | shared | Shared glue not yet classified |
| [platform-services](platform-services.md) | infrastructure | Filestore, cache, telemetry, remote cluster, shared platform |
| [public-model-plugin-sdk](public-model-plugin-sdk.md) | integration | `server/public/model`, plugin API, plugin host contracts |
| [realtime-websockets](realtime-websockets.md) | application | WebSocket hubs, `WebConn`, broadcast and presence |
| [web-client](web-client.md) | presentation | React/TypeScript web app (`webapp/channels`, `webapp/platform`) |

## Navigation

- **Tier 1:** [docs/architecture/](../docs/architecture/)
- **Capabilities:** [../capabilities/INDEX.md](../capabilities/INDEX.md)
- **Patterns:** [../patterns/INDEX.md](../patterns/INDEX.md)
- **Glossary:** [../GLOSSARY.md](../GLOSSARY.md)
- **Repo map:** [../QUICK_REFERENCE.md](../QUICK_REFERENCE.md)
