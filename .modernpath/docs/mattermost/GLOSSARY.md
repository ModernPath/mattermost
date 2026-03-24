# Glossary

Short definitions for terms used across [subsystems](subsystems/INDEX.md) and [capabilities](capabilities/INDEX.md). Prefer linking here instead of repeating long explanations in every doc.

| Term | Meaning |
|------|---------|
| **api4** | Go package `server/channels/api4`: HTTP API v4 route registration and handlers (runtime). Distinct from OpenAPI YAML under `api/`. |
| **App / Channels** | Application layer types in `server/channels/app` that coordinate requests, permissions, and stores (often `*app.App` or channels service). |
| **CEL** | Common Expression Language: used for permission and policy expressions where noted in auth code paths. |
| **Hub (WebSocket)** | Runtime component that fans out `WebSocketEvent` messages to registered `WebConn` connections; multiple hubs may run (typically CPU-scoped). See [Realtime & WebSockets](subsystems/realtime-websockets.md). |
| **Job / worker** | Background unit registered with the job scheduler under `server/channels/jobs`; persists state and runs on an interval or on demand. |
| **MHPNS** | Mattermost Hosted Push Notification Service: regional push endpoints (see `server/public/model/push_notification.go` constants). |
| **OpenAPI reference** | Published HTTP API docs built from YAML under `api/v4/source/`. See [OpenAPI API reference](subsystems/openapi-api-reference.md). |
| **PlatformService** | Core platform facade in `server/channels/app/platform`: WebSocket hub, config, dependencies shared by HTTP and WS paths. |
| **Plugin API** | Stable Go API under `server/public/pluginapi` for `mattermost-plugin` builds; host side under `server/public/plugin`. |
| **Public model** | Shared structs and constants in `server/public/model` consumed by server, clients, and plugins. |
| **Push proxy** | HTTP service that accepts push payloads from the Mattermost server and forwards to vendor networks; URL configured under email/push settings. |
| **Remote cluster** | Federation-style linkage between Mattermost servers; see platform `remotecluster` / shared channel flows. |
| **Search layer** | Store decorator that delegates full-text operations to Elasticsearch/OpenSearch when enterprise search is enabled. |
| **Shared channel** | Cross-cluster channel visibility; implemented in platform services and channels app. |
| **SQL store** | Concrete persistence in `server/channels/store/sqlstore` implementing store interfaces. |
| **Store** | Interface hierarchy under `server/channels/store` for teams, channels, posts, users, etc., often wrapped by cache and search layers. |
| **WebConn** | Active WebSocket connection type managed by the hub (register/unregister, send queue). |

## See also

- [Quick reference](QUICK_REFERENCE.md) — repository layout
- [Tech stack](tech-stack.md)
