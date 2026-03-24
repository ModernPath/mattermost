# Use Cases: server/enterprise/elasticsearch/opensearch

**Tier:** module
**Angle:** use_cases
**Target:** `server/enterprise/elasticsearch/opensearch`

---

# Use Cases Documentation: OpenSearch Enterprise Integration

## Module Overview
This module provides the backend business logic and workflows for integrating OpenSearch as the search engine provider for the Enterprise Edition. It manages the complete lifecycle of the search functionality, including establishing secure connections, indexing data (posts, channels, users, files), and performing automated maintenance on search indexes through aggregation and retention jobs.

**Note:** This module operates as a core backend service. It does not contain user interface routes, controllers, or form handlers. The "User" in these use cases refers to the System Administrator (via configuration) or the System itself executing automated background jobs.

## User Roles and Permissions
*   **User Roles:** Not explicitly defined in code. The module does not contain role-based access control (RBAC) logic for specific user personas (e.g., "Administrator" or "End User").
*   **Access Control (Feature Licensing):** The module enforces business rules based on the system's license status.
    *   **Authorization Rule:** Indexing and aggregation workflows are **only active** if the system's license includes the Elasticsearch feature (`opensearch.go`, `aggregation_job.go`, `aggregation_scheduler.go`).

## Key Business Processes and Workflows

### 1. Initialize OpenSearch Integration
This workflow handles the startup and configuration of the OpenSearch search engine.

*   **Trigger:** System startup or service restart.
*   **Workflow Steps:**
    1.  **Validate Version:** The system fetches server info to ensure the OpenSearch version does not exceed the defined maximum version (`OpensearchInterfaceImpl.fetchServerInfo`).
    2.  **Check License:** The system verifies that the license possesses the Elasticsearch feature.
    3.  **Configure Connection:** A client is created using configuration settings for URLs, authentication, and TLS (`createClient`).
    4.  **Setup Index Templates:** Templates for posts, channels, users, and files are created.
    5.  **Configure Analyzers:** If specific plugins (e.g., `analysis-nori`) are detected, CJK analyzers are configured.
    6.  **Start Processors:** Bulk processors are initialized to handle incoming data.
*   **Success Condition:** The engine is marked as active and ready for indexing/searching.
*   **Error Condition:** If the version is invalid or the license is missing, the engine fails to start.

### 2. Index Content (Posts, Channels, Users, Files)
This workflow manages the ingestion of data into the OpenSearch cluster.

*   **Trigger:** Creation or update of content within the application.
*   **Workflow Steps:**
    1.  **Check Enablement:** The system checks if `EnableIndexing` is true in the configuration.
    2.  **Determine Processing Mode:**
        *   If `LiveIndexingBatchSize` > 1, operations are sent to a **Bulk Processor**.
        *   If `LiveIndexingBatchSize` = 1, operations are processed **Synchronously**.
    3.  **Buffering (if Bulk):** Operations are added to an in-memory buffer.
    4.  **Flushing:** The buffer is automatically flushed to OpenSearch based on thresholds:
        *   Size in bytes (`FlushBytes`).
        *   Number of requests (`FlushNumReqs`).
        *   Time interval (`FlushInterval`).
*   **Feature:** Supports indexing of posts, channels, users, and files.

### 3. Aggregate and Purge Historical Indexes
This is an automated background maintenance workflow designed to manage storage and performance by consolidating old data.

*   **Trigger:** Scheduled job based on `PostsAggregatorJobStartTime` configuration.
*   **Workflow Steps:**
    1.  **Job Scheduling:** The scheduler checks if a job is already running or if a bulk indexing job is in progress. If so, the new job is skipped to prevent conflicts.
    2.  **Identify Targets:** The worker identifies daily post indexes that are older than the `AggregatePostsAfterDays` retention period.
    3.  **Reindexing:** Data from old daily indexes is reindexed into a consolidated index.
    4.  **Deletion:** The old daily indexes are deleted.
    5.  **Batch Processing:** Deletion occurs in batches (default size 20) to prevent overloading the cluster.
*   **Cancellation:** The worker supports immediate stoppage if a cancellation signal is received.

### 4. Configure Secure Client Connections
This workflow ensures that the connection between the application and OpenSearch is secure and resilient.

*   **Trigger:** Client initialization (during `Start`).
*   **Workflow Steps:**
    1.  **TLS Configuration:**
        *   Loads CA certificates from the file backend.
        *   Loads client certificates and keys for mutual TLS.
        *   Skips TLS verification only if explicitly configured (`SkipTLSVerification`).
    2.  **Node Discovery:** If `Sniff` is enabled, the client performs node discovery on startup and every 30 seconds thereafter.
    3.  **Retry Logic:** Configures automatic retries for failed requests (specifically on status codes 502, 503, 504, and 429).

## Feature Descriptions

Based on the implemented code logic, the following features are exposed:

*   **Bulk Indexing Optimization:** Automatically batches index and delete operations to improve throughput and reduce network overhead. (Implemented in `bulk.go`)
*   **Index Aggregation:** Automates the cleanup of old daily search indexes by merging them into a consolidated index and purging the originals. (Implemented in `aggregation_job.go`)
*   **CJK Language Support:** Conditionally enables specific analyzers for Chinese, Japanese, and Korean text processing if the corresponding OpenSearch plugins are installed. (Implemented in `opensearch.go`)
*   **Feature Availability Checks:** Provides status checks for Indexing, Searching, and Autocompletion capabilities based on current configuration. (Implemented in `Is...Enabled` methods in `opensearch.go`)

## Edge Cases and Error Handling

The module implements specific handling for the following edge cases:

*   **Version Incompatibility:** The system prevents startup if the OpenSearch server version exceeds the maximum supported version defined in the code.
*   **Cluster Overload Prevention:** During index aggregation, old indexes are deleted in specific batch sizes (e.g., 20) rather than all at once to prevent overwhelming the cluster.
*   **Job Conflicts:** The aggregation scheduler explicitly checks for pending "Bulk Indexing" jobs and skips scheduling if one is active, preventing resource contention.
*   **License Expiration/Missing:** If the license is nil or lacks the Elasticsearch feature, both the indexer and aggregator jobs are disabled, and the engine will not start.
*   **Graceful Shutdown:** The `Stop` method ensures that bulk processors flush any remaining pending requests before terminating, preventing data loss during shutdown.
*   **Plugin Dependency:** CJK analyzer configuration is conditional; if the required plugins are not detected on the server, the feature remains disabled without failing the startup.


---

## Summary

# Use Cases Documentation: OpenSearch Enterprise Integration
