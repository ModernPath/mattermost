# Enterprise Features

Contains enterprise-specific functionality such as advanced Elasticsearch/OpenSearch integration, message export compliance, and metrics.

## Type
enterprise

## Layer
application / data

## Responsibilities

- Indexing application data (posts, channels, users, files) into Elasticsearch or OpenSearch backends.
- Managing search index lifecycle, reindexing, and backend-specific adapters.
- Exporting message data for compliance workflows (e.g., CSV/Global Relay-style pipelines).
- Exposing enterprise metrics and monitoring hooks where licensed.

## Key paths

| Path | Role |
|------|------|
| `server/enterprise/elasticsearch/` | Elasticsearch and OpenSearch backends, shared indexing helpers |
| `server/enterprise/message_export/` | Compliance-oriented export pipeline and shared types |
| `server/enterprise/metrics/` | Enterprise metrics integration |
| `server/channels/store/searchlayer/` | Store layer delegation to enterprise search (with DAL) |

## Technologies

Go; Elasticsearch/OpenSearch clients as wired in enterprise packages; build may use license/enterprise tags—see server `Makefile` and product docs.

## See also

- [Data access layer](data-access-layer.md) (search layer composition)
- [Platform services](platform-services.md) (`searchengine` and related)
- Capabilities: [Enterprise search](../capabilities/enterprise-search.md), [Observability](../capabilities/observability.md)
