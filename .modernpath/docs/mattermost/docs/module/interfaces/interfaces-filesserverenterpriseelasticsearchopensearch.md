# Interfaces: server/enterprise/elasticsearch/opensearch

**Tier:** module
**Angle:** interfaces
**Target:** `server/enterprise/elasticsearch/opensearch`

---

# OpenSearch Interface Documentation

This module implements the OpenSearch search engine provider for Mattermost Enterprise, managing the connection lifecycle, data indexing, and background maintenance jobs.

## External Service Integration: OpenSearch

The module communicates with external OpenSearch clusters using the HTTP/HTTPS protocol via the `opensearch-go/v4` and `go-elasticsearch/v8` client libraries.

### Connection Management
Connections are established and configured in `common.go` through `createClientConfig`.
- **Protocol**: HTTP/HTTPS.
- **Node Discovery**: If "Sniffing" is enabled in configuration, the client performs node discovery on startup and every 30 seconds thereafter.
- **Retry Mechanism**: The client is configured to retry requests up to 3 times when encountering specific HTTP status codes: `502` (Bad Gateway), `503` (Service Unavailable), `504` (Gateway Timeout), and `429` (Too Many Requests).
- **Timeouts**: Request timeouts are derived from the `ElasticsearchSettings.RequestTimeoutSeconds` configuration.

### Security & Authentication
- **Authentication**: Supports Basic Authentication (Username/Password) as defined in the Mattermost server configuration.
- **TLS/SSL**: 
    - Supports custom CA certificates read from the Mattermost file store.
    - Supports client-side certificate-based authentication (Cert and Key files).
    - Verification can be bypassed if `SkipTLSVerification` is set to `true`.

### Version Compatibility
- **Validation**: The module explicitly fetches server info (`fetchServerInfo`) and validates that the OpenSearch server version does not exceed a defined maximum version.
- **Feature Detection**: The module checks for the presence of specific plugins (e.g., `analysis-nori` for CJK support) to determine if specialized analyzers should be configured in index templates.

---

## Internal Integration Points

The module integrates with the Mattermost core through several internal interfaces and the Job Server.

### Search Engine Interface (`OpensearchInterfaceImpl`)
Located in `opensearch.go`, this is the primary driver for search operations.
- **Lifecycle Methods**: `Start()` (initializes client and templates), `Stop()` (shuts down processors).
- **Status Checks**: `IsEnabled()`, `IsActive()`, `IsIndexingEnabled()`, `IsSearchEnabled()`, `IsAutocompletionEnabled()`.
- **Metadata**: `GetName()` (returns "opensearch"), `GetVersion()`, `GetFullVersion()`, `GetPlugins()`.

### Job Server Integration
The module provides workers and schedulers for asynchronous tasks.

| Component | Job Type | Purpose |
| :--- | :--- | :--- |
| `OpensearchIndexerInterfaceImpl` | `EnterpriseOpensearchIndexer` | Asynchronous bulk indexing of system data. |
| `OpensearchAggregatorWorker` | Post Aggregation | Consolidates daily post indexes and purges old ones based on retention. |
| `OpenSearchAggregatorScheduler` | Post Aggregation | Schedules aggregation jobs based on `PostsAggregatorJobStartTime`. |

**Workflow Rules**:
- **Conflict Avoidance**: The `OpenSearchAggregatorScheduler` will not schedule an aggregation job if a bulk indexing job (`JobTypeElasticsearchPostIndexing`) is currently pending or running.
- **Concurrency**: Only one aggregation job can run at a time (`pendingJobs` check).

---

## Data Exchange & Protocols

### Bulk Processing Protocol
To optimize throughput, the module implements a buffering mechanism in `bulk.go`.
- **Buffering Logic**: Accumulates `IndexOp` and `DeleteOp` requests in memory.
- **Flush Thresholds**:
    - **Byte Size**: Flushes when the buffer reaches `FlushBytes`.
    - **Request Count**: Flushes when the number of requests reaches `FlushNumReqs`.
    - **Time Interval**: A background `periodicFlusher` triggers a flush at regular intervals defined by `FlushInterval`.

### Index Templates
Upon startup, the module ensures the existence of index templates for:
- Posts
- Channels
- Users
- Files

These templates define the mapping and analyzers (including CJK analyzers if the relevant plugins are detected).

---

## Error Handling

The module uses a standardized error handling strategy:
- **Format**: Returns `*model.AppError`, which wraps underlying OpenSearch or network errors.
- **Context**: Errors include context-specific messages and map to relevant HTTP status codes.
- **OpenSearch Specifics**: The module parses detailed error responses from OpenSearch, including `CausedBy` structures, to provide granular failure information (evidenced in `TestTemplateCreationClientError`).

---

## Configuration & Authorization

Access to OpenSearch features is governed by both licensing and system configuration:
- **License Requirement**: Features are only active if the Mattermost license includes the "Elasticsearch" feature.
- **Configuration Flags**: 
    - `EnableIndexing`: Controls whether data is sent to OpenSearch.
    - `EnableSearch`: Controls whether search queries are directed to OpenSearch.
    - `EnableAutocomplete`: Controls whether autocompletion uses OpenSearch.
    - `LiveIndexingBatchSize`: If set to `> 1`, the module uses asynchronous bulk processing; otherwise, it defaults to synchronous processing.


---

## Summary

# OpenSearch Interface Documentation
