# Capabilities cross-reference

**Capability → primary code paths.** Use this for fast navigation; full prose stays in each capability page and [subsystems/INDEX.md](../subsystems/INDEX.md).

| Capability | Primary paths |
|------------|----------------|
| [Background job processing](background-job-processing.md) | `server/channels/jobs/`, `server/channels/jobs/schedulers.go` |
| [Caching](caching.md) | `server/platform/services/cache/`, `server/channels/store/localcachelayer/` |
| [Data persistence](data-persistence.md) | `server/channels/store/`, `server/channels/store/sqlstore/` |
| [Developer tooling](developer-tooling.md) | `api/`, `tools/mmgotool/`, `server/cmd/mmctl/` |
| [Enterprise search](enterprise-search.md) | `server/enterprise/elasticsearch/`, `server/channels/store/searchlayer/`, `server/platform/services/searchengine/` |
| [File storage](file-storage.md) | `server/platform/shared/filestore/` |
| [Internationalization](internationalization.md) | `tools/mmgotool/`, `webapp/channels/` (i18n usage per feature) |
| [Notifications](notifications.md) | `server/channels/app/notification.go`, `server/channels/app/notification_push.go` |
| [Observability](observability.md) | `server/platform/services/telemetry/`, `server/public/shared/mlog/`, `server/enterprise/metrics/` |
| [Plugin system](plugin-system.md) | `server/public/plugin/`, `server/public/pluginapi/`, `server/public/model/` |
| [Realtime messaging](realtime-messaging.md) | `server/channels/app/platform/web_hub.go`, `server/channels/app/platform/websocket_router.go`, `server/channels/wsapi/` |
| [REST API](rest-api.md) | `server/channels/api4/` |
| [Search](search.md) | `server/channels/store/searchlayer/`, `server/platform/services/searchengine/`, `server/enterprise/elasticsearch/` |
| [User authentication](user-authentication.md) | `server/channels/api4/user.go`, `server/channels/app/` (auth/session flows) |

## OpenAPI vs runtime API

| Concern | Path |
|---------|------|
| Published OpenAPI (YAML, docs site) | `api/v4/source/` |
| Live HTTP handlers | `server/channels/api4/` |

## Related

- [INDEX.md](INDEX.md) — capability list with subsystem mapping
- [GLOSSARY.md](../GLOSSARY.md)
- [QUICK_REFERENCE.md](../QUICK_REFERENCE.md)
