# Data Models: server/enterprise/elasticsearch/elasticsearch

**Tier:** module
**Angle:** data_models
**Target:** `server/enterprise/elasticsearch/elasticsearch`

---

# Data Models Documentation

## Module Overview
This module provides the core data structures and client implementations for integrating with Elasticsearch/OpenSearch within the Mattermost Enterprise Edition. The data models defined here primarily manage the state of the search engine connection, bulk processing operations, and background job execution. The module does not define the schema of the indexed documents (e.g., Posts, Channels) directly but provides the mechanisms (bulk clients, indexers) to persist and manage that data in Elasticsearch.

## Core Data Structures

### ElasticsearchInterfaceImpl
*   **File:** `elasticsearch.go`
*   **Type:** Struct
*   **Description:** The main implementation struct for the Elasticsearch search engine interface.
*   **Attributes (Inferred from description):**
    *   Client connection
    *   Configuration settings
    *   Bulk processors
*   **Role:** Acts as the bridge between Mattermost platform services and the external search engine, managing the connection lifecycle and version compatibility.

### ElasticsearchAggregatorWorker
*   **File:** `aggregation_job.go`
*   **Type:** Struct
*   **Description:** The worker implementation that handles the execution of aggregation jobs.
*   **Role:** Manages the lifecycle of aggregation tasks, identifying old daily indexes, triggering reindexing, and cleaning up obsolete data.

### ElasticsearchIndexerInterfaceImpl
*   **File:** `indexing_job.go`
*   **Type:** Struct
*   **Description:** Contains the logic to create a worker for indexing data.
*   **Attributes:**
    *   `Server`: *app.Server
    *   `bulkProcessor`: esutil.BulkIndexer
*   **Role:** Bridges the Mattermost application server with the Elasticsearch bulk processing infrastructure.

### DataBulkClient
*   **File:** `bulk_client_data.go`
*   **Type:** Struct
*   **Description:** A wrapper around `go-elasticsearch/v8` `esutil.BulkIndexer` providing asynchronous bulk operations.
*   **Attributes:**
    *   `indexer`: The underlying bulk indexer.
    *   `client`: Elasticsearch client.
    *   `settings`: Configuration settings.
    *   `timeout`: Request timeout duration.
    *   `logger`: Logging interface.
    *   `mutex`: Thread safety synchronization primitive.
*   **Behavior:** Supports time- and size-based flush thresholds. Handles document serialization for structs, byte slices, and JSON.

### ReqBulkClient
*   **File:** `bulk_client_req.go`
*   **Type:** Struct
*   **Description:** A bulk client that batches operations based on the number of pending requests or a time interval.
*   **Attributes:**
    *   Elasticsearch client
    *   Bulk indexer
    *   Settings (thresholds)
    *   Timeout
    *   Logger
    *   Synchronization primitives (mutex, waitgroup)
    *   Channels for controlling the background flusher
*   **Behavior:** Uses a background goroutine for periodic flushing and a mutex for thread safety.

### SyncBulk
*   **File:** `sync_bulk.go`
*   **Type:** Struct
*   **Description:** A wrapper struct containing the Elasticsearch typed client and bulk indexer for synchronous bulk operations.
*   **Behavior:** Provides a synchronous interface for bulk operations, handling document serialization for byte slices, JSON raw messages, and structs.

## Interfaces

### BulkClient
*   **File:** `bulk.go`
*   **Type:** Interface
*   **Description:** Defines the contract for bulk Elasticsearch operations.
*   **Methods:**
    *   `IndexOp`: Adds an index operation.
    *   `DeleteOp`: Adds a delete operation.
    *   `Flush`: Manually triggers a flush.
    *   `Stop`: Gracefully stops the processor.

## Data Persistence Logic

### Indexing Strategies
The module implements distinct strategies for persisting data to Elasticsearch via the `BulkClient` interface implementations:

1.  **Data-Based (Size/Time):** Implemented by `DataBulkClient`. Flushes are triggered by byte size (`common.BulkFlushBytes`) or time intervals (defaulting to 1 hour if unset to prevent default 30s flushes).
2.  **Request-Based (Count/Time):** Implemented by `ReqBulkClient`. Flushes are triggered by the number of pending requests (`FlushNumReqs`) or a time interval.
3.  **Synchronous:** Implemented by `SyncBulk`. Provides immediate execution context for bulk operations.

### Index Lifecycle Management
*   **Aggregation:** The `ElasticsearchAggregatorWorker` manages the transition of data from daily post indexes to an aggregate index.
*   **Retention:** Logic exists to identify daily post indexes older than a configured retention period (`AggregatePostsAfterDays`), trigger reindexing, and subsequently delete the old daily indexes in batches.

## Data Validation and Constraints

### Configuration Validation
*   **Bulk Client Factory (`NewBulk` in `bulk.go`):**
    *   **Constraint:** At least one of `FlushBytes`, `FlushInterval`, or `FlushNumReqs` must be non-zero.
    *   **Constraint:** `FlushBytes` and `FlushNumReqs` cannot both be non-zero (mutually exclusive strategies).
*   **Data Bulk Client (`NewDataBulkClient` in `bulk_client_data.go`):**
    *   **Constraint:** `FlushNumReqs` must be 0 (must not use request-count-based flushing).
*   **Request Bulk Client (`NewReqBulkClient` in `bulk_client_req.go`):**
    *   **Constraint:** `FlushBytes` must be 0 (must not use byte-based flushing).

### Operational Constraints
*   **Indexing Sync Mode:** Indexing is determined to be synchronous if `LiveIndexingBatchSize` configuration is less than or equal to 1.
*   **Aggregation Job:** Only processes post indexes older than the `AggregatePostsAfterDays` configuration.
*   **Batch Deletion:** Old indexes are deleted in batches of size `indexDeletionBatchSize` (set to 20 in `aggregation_job.go`) to prevent system overload.

## External Data Dependencies
*   **Elasticsearch Types:** The module utilizes `github.com/elastic/go-elasticsearch/v8/typedapi/types` for constructing documents and queries, though the specific schema mappings are not defined within this module's scope.
*   **Mattermost Models:** Interacts with `github.com/mattermost/mattermost/server/public/model` for application-level entities (e.g., `model.Job`, `model.Post` implied by `IndexPost`), but does not define their schemas.

## Entity Relationships (Internal)
*   **ElasticsearchAggregatorInterfaceImpl** acts as a factory for **ElasticsearchAggregatorWorker**.
*   **ElasticsearchIndexerInterfaceImpl** acts as a factory for the generic **model.Worker**.
*   **NewBulk** (Factory) returns either a **DataBulkClient** or **ReqBulkClient** depending on configuration.
*   **ElasticsearchInterfaceImpl** utilizes **BulkClient** implementations for data persistence operations.


---

## Summary

# Data Models Documentation
