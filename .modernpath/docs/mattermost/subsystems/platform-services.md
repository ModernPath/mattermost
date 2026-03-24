# Platform Services

Provides shared infrastructure services and integrations such as file storage, caching, search engines, telemetry, and remote cluster management.

## Type
infrastructure

## Layer
infrastructure

## Responsibilities
- Managing secure communication and data synchronization between remote Mattermost clusters (RemoteCluster, SharedChannel).
- Extracting text content from various document formats (PDF, Office docs) for indexing and search (DocExtractor).
- Proxying and securing external image requests to improve privacy and performance (ImageProxy).
- Abstracting and managing search engine backends (Elasticsearch, Database) for full-text search capabilities.
- Handling in-place server upgrades and AWS marketplace metering (Upgrader, AwsMeter).

## Key paths

| Path | Role |
|------|------|
| `server/platform/services/cache/` | Cache abstraction |
| `server/platform/services/searchengine/` | Search engine integration |
| `server/platform/services/remotecluster/` | Remote cluster sync |
| `server/platform/services/sharedchannel/` | Shared channels |
| `server/platform/services/telemetry/` | Telemetry |
| `server/platform/shared/filestore/` | File storage backend abstraction |
| `server/platform/shared/mail/` | Email helpers |
| `server/channels/app/platform/` | `PlatformService`, WebSocket hub, shared runtime |

## Technologies

Go; optional enterprise search backends via [Enterprise Features](enterprise-features.md).

## See also

- [Data access layer](data-access-layer.md) (store + search layers)
- [File storage](../capabilities/file-storage.md) capability
