# Use Cases: server/enterprise/elasticsearch/elasticsearch

**Tier:** module
**Angle:** use_cases
**Target:** `server/enterprise/elasticsearch/elasticsearch`

---

# Use Cases Documentation: Elasticsearch Module

## Module Overview
This module provides the backend infrastructure for integrating Mattermost Enterprise with Elasticsearch or OpenSearch. It manages the lifecycle of search engine connections, handles the bulk indexing of data (such as posts and channels), and manages background jobs for aggregating and purging old index data.

**Note:** This module is a backend core component. It does not contain user-facing UI controllers or routes. The "User" in these use cases refers to the System Administrator configuring the environment or the System itself executing automated background jobs.

## User Roles and Personas
*   **Not explicitly defined in code.** The code validates enterprise licenses and configuration settings to enable features but does not define specific user roles (e.g., "Admin" vs "User") within this specific module scope.

## Key Use Cases

### 1. Initialize Elasticsearch Connection
**Description:** The system establishes a connection to the Elasticsearch/OpenSearch cluster, validates compatibility, and configures necessary resources like index templates and bulk processors.

**Workflow:**
1.  **License Validation:** The system checks for an active Enterprise license with the Elasticsearch feature enabled.
2.  **Connection Establishment:** A client is created using configured connection strings, security settings (TLS/CA), and retry policies.
3.  **Compatibility Check:** The system fetches server info to verify the Elasticsearch version (maximum supported major version is 8).
4.  **Plugin Configuration:** If specific language analysis plugins (analysis-nori, analysis-kuromoji, analysis-smartcn) are detected, CJK analyzers are configured in the index templates.
5.  **Resource Setup:** Bulk processors for indexing are initialized based on configuration thresholds.

**Business Rules:**
*   Integration requires an active enterprise license with the Elasticsearch feature enabled.
*   The maximum supported Elasticsearch major version is 8.
*   CJK analyzers are only configured if the corresponding Elasticsearch plugins are installed.

**Error Handling:**
*   Returns `*model.AppError` for critical initialization failures.
*   Logs warnings for non-critical failures (e.g., plugin retrieval issues).

---

### 2. Perform Bulk Indexing
**Description:** The system efficiently synchronizes data to Elasticsearch by batching operations based on specific configuration thresholds (size, count, or time).

**Workflow:**
1.  **Client Selection:** The system instantiates a bulk client. The implementation strategy is chosen based on configuration:
    *   **DataBulkClient:** Used when byte-based flushing is configured.
    *   **ReqBulkClient:** Used when request-count-based flushing is configured.
2.  **Operation Queuing:** Index or Delete operations are added to the buffer.
3.  **Automatic Flushing:**
    *   **Byte-based:** Flushes when the buffer size exceeds `common.BulkFlushBytes` or after a 30-second interval.
    *   **Count-based:** Flushes when the number of pending requests exceeds `FlushNumReqs` or after a configured `FlushInterval`.
4.  **Manual Flushing:** The system supports manual flushing (implemented by closing and recreating the underlying indexer) to ensure data persistence.
5.  **Sync vs Async:** If `LiveIndexingBatchSize` is less than or equal to 1, indexing occurs synchronously; otherwise, it is asynchronous.

**Business Rules:**
*   `FlushBytes` and `FlushNumReqs` thresholds are mutually exclusive; only one strategy can be active.
*   At least one flush threshold (bytes, interval, or count) must be non-zero.
*   Documents must be serializable (structs, byte slices, or JSON raw messages).

**Error Handling:**
*   Errors during client creation are logged.
*   OnError callbacks log processing failures during bulk operations.

---

### 3. Aggregate and Purge Old Post Indexes
**Description:** A background job runs periodically to optimize storage by moving old post data from daily indexes into a single aggregate index and deleting the obsolete daily indexes.

**Workflow:**
1.  **Job Eligibility:** The system checks if the aggregation job is enabled (valid license + indexing enabled).
2.  **Conflict Check:** The scheduler ensures no other aggregation job is pending and no bulk indexing job is currently running before starting.
3.  **Identify Old Data:** The worker identifies daily post indexes older than the configured `AggregatePostsAfterDays` threshold.
4.  **Reindexing:** The worker triggers a reindexing job to move data from the old daily indexes into the aggregate index.
5.  **Wait for Completion:** The worker polls the status of the reindexing job.
6.  **Cleanup:** Upon successful reindexing, the worker deletes the old daily indexes in batches of 20 to prevent system overload.

**Business Rules:**
*   Only post indexes older than `AggregatePostsAfterDays` are eligible.
*   Old indexes are deleted in batches of 20.
*   The job must wait for the triggered reindexing job to complete successfully before deleting old indexes.

**Error Handling:**
*   Logs warnings for recoverable issues (e.g., parsing index dates).
*   Logs errors for critical failures (e.g., client creation).
*   Sets job status to error or canceled based on failure type.

---

### 4. Schedule Background Jobs
**Description:** The system manages the scheduling of indexing and aggregation jobs, ensuring they run at appropriate intervals without conflicting with one another.

**Workflow:**
1.  **Enablement Check:** The scheduler verifies the license and configuration (indexing enabled) before allowing jobs to be scheduled.
2.  **Time Calculation:** The next run time is calculated based on the configured start time.
3.  **Conflict Prevention:**
    *   **Aggregation:** Checks for pending aggregator jobs or running bulk indexing jobs. If found, the new aggregation job is skipped (returns nil).
    *   **Indexing:** Creates jobs that enter a 'Pending' status to be picked up by the worker.

**Business Rules:**
*   A new aggregation job will not be scheduled if another aggregator job is already pending.
*   A new aggregation job will not be scheduled if a bulk indexing job is currently running.

**Error Handling:**
*   Returns `AppError` for failures.
*   Returns nil to skip scheduling if conflicts exist (specifically for aggregation).

## Business Rules & Constraints

### Configuration & Licensing
*   **License Requirement:** Elasticsearch features (indexing, aggregation) require an active Enterprise license with the specific feature enabled.
*   **Version Constraint:** The maximum supported Elasticsearch major version is 8.
*   **Flush Strategy Exclusivity:** `FlushBytes` and `FlushNumReqs` cannot both be non-zero.
*   **Threshold Validation:** At least one flush threshold (`FlushBytes`, `FlushInterval`, or `FlushNumReqs`) must be non-zero.

### Data Retention
*   **Aggregation Threshold:** Posts are only aggregated if they reside in indexes older than `AggregatePostsAfterDays`.
*   **Deletion Batching:** To prevent overload, old indexes are deleted in batches of 20 during the aggregation cleanup phase.

### Network & Client Behavior
*   **Retry Policy:** The client retries on HTTP status codes 502, 503, 504, and 429 with a maximum of 3 retries.
*   **Node Discovery:** Node discovery runs every 30 seconds when enabled.
*   **Synchronous Indexing:** Indexing is forced to be synchronous if `LiveIndexingBatchSize` <= 1.

## Error Handling Scenarios

*   **Initialization Failures:** Critical failures during client startup (e.g., connection refused, invalid certificates) return `*model.AppError` and prevent the service from starting.
*   **Job Conflicts:** If a scheduling conflict is detected (e.g., bulk job running during aggregation attempt), the system logs a warning and skips the job creation rather than failing.
*   **Bulk Processing Errors:** Errors during bulk operations are captured via `OnError` callbacks and logged. The system attempts to continue processing remaining items.
*   **Reindexing Failures:** If the reindexing process triggered by the aggregation job fails, the subsequent deletion of old indexes is halted to prevent data loss.


---

## Summary

# Use Cases Documentation: Elasticsearch Module
