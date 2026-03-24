# Data Models: server/enterprise/elasticsearch/opensearch

**Tier:** module
**Angle:** data_models
**Target:** `server/enterprise/elasticsearch/opensearch`

---

# Data Models Documentation: OpenSearch Module

## Overview
This module provides the data persistence and indexing layer for integrating Mattermost with OpenSearch. It manages the synchronization of application data (Posts, Channels, Users, Files) into OpenSearch indexes, handles the buffering of write operations via bulk processing, and manages the lifecycle of search indexes (including daily aggregation and retention).

The module does not define SQL database schemas but rather defines internal Go structures for managing state, buffering, and configuration, and interacts with OpenSearch index templates.

## Configuration Data Models

The module relies on configuration structures defined in `github.com/mattermost/mattermost/server/public/model`.

### `model.ElasticsearchSettings`
This structure contains the configuration settings driving the OpenSearch integration. Based on the analysis, the following fields are explicitly referenced or used:

| Field Name | Type | Description | Source |
| :--- | :--- | :--- | :--- |
| `EnableIndexing` | `bool` | Flag indicating if indexing is active. | `indexing_job_test.go`, `aggregation_scheduler.go` |
| `PostsAggregatorJobStartTime` | `string` | Configuration value parsed as HH:MM format to schedule aggregation jobs. | `aggregation_scheduler.go` |
| `AggregatePostsAfterDays` | `int` | Threshold in days; only post indexes older than this value are purged. | `aggregation_job.go` |
| `RequestTimeoutSeconds` | `int` | Used to derive the bulk indexer timeout. | `indexing_job.go` |
| `LiveIndexingBatchSize` | `int` | Determines if indexing is synchronous (if <= 1) or bulk. | `opensearch.go` |
| `SkipTLSVerification` | `bool` | If true, TLS verification is skipped for the client. | `common.go` |
| `Sniff` | `bool` | If enabled, node discovery is performed on startup and every 30 seconds. | `common.go` |
| `Trace` | `string` | If set to "all", debug logging is enabled for the bulk indexer and client. | `indexing_job.go`, `common.go` |

### `model.Config`
The root configuration structure which contains `ElasticsearchSettings`.

## Internal Data Structures

### `Bulk`
Located in `bulk.go`, this struct manages the buffering and flushing of OpenSearch operations.

**Fields:**
*   `mut`: `sync.Mutex` - Synchronization primitive for thread-safe buffer access.
*   `quitFlusher`: `chan struct{}` - Channel to signal the background flusher to stop.
*   `quitFlusherWg`: `sync.WaitGroup` - WaitGroup to wait for the flusher goroutine to finish.
*   `buf`: `bytes.Buffer` - In-memory buffer accumulating index and delete operations.
*   `client`: `*opensearchapi.Client` - The OpenSearch client connection.
*   `bulkSettings`: `*common.BulkSettings` - Configuration settings for bulk behavior (thresholds).
*   `request timeout`: `time.Duration` - Timeout setting for requests.
*   `logger`: `mlog.LoggerIFace` - Logger instance.
*   `pending request counter`: `int` - Counter tracking the number of requests currently in the buffer.

**Behavior:**
*   Buffers data until `FlushBytes` or `FlushNumReqs` thresholds are met.
*   Supports periodic flushing via a background goroutine if `FlushInterval` > 0.

### `OpensearchIndexerInterfaceImpl`
Located in `indexing_job.go`, this struct bridges the job scheduler with the OpenSearch bulk indexer.

**Fields:**
*   `Server`: `app.Server` - Reference to the application server/platform.
*   `bulkProcessor`: `opensearchutil.BulkIndexer` - The specific OpenSearch utility for bulk indexing.

### `OpenSearchAggregatorScheduler`
Located in `aggregation_scheduler.go`, this struct manages the scheduling of post aggregation jobs.

**Fields:**
*   `jobServer`: `jobs.JobServer` - Interface for job scheduling and management.
*   `server`: `*app.App` - Reference to the application context.

### `OpensearchInterfaceImpl`
Located in `opensearch.go`, this is the core implementation struct for the search engine interface.
*   *Note: Specific field definitions are not detailed in the provided analysis data, but it manages the connection lifecycle, bulk processors, and index templates.*

## OpenSearch Persistence & Schemas

The module manages data persistence within OpenSearch rather than a relational database.

### Index Templates
The module explicitly creates index templates for the following entity types:
*   **Posts**
*   **Channels**
*   **Users**
*   **Files**

These templates are set up during the `Start` phase of `OpensearchInterfaceImpl`.

### Indexing Strategy
*   **Daily Indexes:** Posts are indexed into daily indexes.
*   **Aggregation:** A background worker (`OpensearchAggregatorWorker`) identifies daily post indexes older than `AggregatePostsAfterDays`, triggers a reindexing job to consolidate data, and deletes the old daily indexes.
*   **Batch Deletion:** Old indexes are deleted in batches (size `indexDeletionBatchSize`, hardcoded to 20 in business rules) to prevent cluster overload.

### Document Data Model
*   **`common.ESPost`**: Referenced in `bulk_test.go` as the data structure used for post documents. This structure (defined in the `common` package) represents the shape of a Post entity when indexed in OpenSearch.

### Analyzers
*   **CJK Analyzers:** The module conditionally configures CJK (Chinese, Japanese, Korean) analyzers if specific plugins (e.g., `analysis-nori`) are detected on the OpenSearch server.

## Job Data Models

The module interacts with the job scheduling system using the following structure:

### `model.Job`
Standard job entity used to track aggregation and indexing tasks.

**Explicitly Referenced Attributes:**
*   **Status:** Used to check if a job is pending or running.
*   **Type:** Used to identify `JobTypeElasticsearchPostIndexing` (bulk indexing) to prevent scheduling conflicts with aggregation jobs.

## Entity Relationships

```mermaid
classDiagram
    class model.Config {
        +ElasticsearchSettings ElasticsearchSettings
    }

    class model.ElasticsearchSettings {
        +EnableIndexing bool
        +PostsAggregatorJobStartTime string
        +AggregatePostsAfterDays int
        +RequestTimeoutSeconds int
        +LiveIndexingBatchSize int
    }

    class Bulk {
        +mut sync.Mutex
        +buf bytes.Buffer
        +client *opensearchapi.Client
        +bulkSettings *common.BulkSettings
        +pending request counter int
    }

    class OpensearchIndexerInterfaceImpl {
        +Server app.Server
        +bulkProcessor opensearchutil.BulkIndexer
    }

    class OpenSearchAggregatorScheduler {
        +jobServer jobs.JobServer
        +server *app.App
    }

    class OpensearchInterfaceImpl {
        <<Core Driver>>
    }

    class common.ESPost {
        <<Document Structure>>
    }

    model.Config *-- model.ElasticsearchSettings : contains
    OpensearchInterfaceImpl *-- Bulk : uses
    OpensearchIndexerInterfaceImpl *-- opensearchutil.BulkIndexer : wraps
    OpenSearchAggregatorScheduler *-- jobs.JobServer : uses
    Bulk --> common.ESPost : buffers
```

## Data Validation & Constraints

### Configuration Validation
*   **PostsAggregatorJobStartTime:** Must be parseable as a time in "HH:MM" format. If parsing fails, the scheduler returns nil for the next schedule time.
*   **Version Check:** The OpenSearch server version must not exceed a defined maximum version (validated in `fetchServerInfo`).

### Operational Constraints
*   **Indexing Enablement:** Indexing only occurs if the license has the Elasticsearch feature *and* `EnableIndexing` is true.
*   **Aggregation Conflicts:** Aggregation jobs are skipped if another aggregation job is already running (`pendingJobs` is true) or if a bulk indexing job (`JobTypeElasticsearchPostIndexing`) is in progress.
*   **Buffer Flushing:** The `Bulk` struct enforces flushing based on byte size (`FlushBytes`) or request count (`FlushNumReqs`).
*   **Retrieval Limits:** Index deletion occurs in batches of 20 to prevent overloading the cluster.


---

## Summary

# Data Models Documentation: OpenSearch Module
