# Interfaces: server/enterprise/elasticsearch/common

**Tier:** module
**Angle:** interfaces
**Target:** `server/enterprise/elasticsearch/common`

---

This documentation describes the integration points, data structures, and protocols used by the `server/enterprise/elasticsearch/common` module to communicate with Elasticsearch/OpenSearch and the Mattermost internal job system.

## External Service Integration: Elasticsearch/OpenSearch

The module interacts with Elasticsearch/OpenSearch primarily through index template management and bulk data ingestion.

### Index Template API
The module constructs requests for the Elasticsearch `_index_template` API to define how data is stored and analyzed.

*   **Integration Point:** `github.com/elastic/go-elasticsearch/v8/typedapi/indices/putindextemplate`
*   **Template Types:**
    *   **Posts:** Configured via `GetPostTemplate`. Includes specific mappings for `hashtags` (using `mm_hashtag` normalizer) and text fields (stripping underscores via pattern filters).
    *   **File Info:** Configured via `GetFileInfoTemplate`.
    *   **Channels:** Configured via `GetChannelTemplate`.
    *   **Users:** Configured via `GetUserTemplate`.
*   **Language Analyzers (Functional Options):**
    *   `WithNoriAnalyzer`: Korean language support.
    *   `WithKuromojiAnalyzer`: Japanese language support.
    *   `WithSmartCNAnalyzer`: Chinese language support.

### Bulk Data Ingestion
The system uses a bulk processing strategy to synchronize data.
*   **Protocol:** HTTP (via Elasticsearch typed API).
*   **Configuration (`BulkSettings`):**
    *   **Flush Interval:** 5 seconds.
    *   **Flush Threshold:** 10 MiB (`BulkFlushBytes`).
*   **Index Naming Strategy:**
    *   Newer posts (within a specific cutoff, e.g., 7 days) are routed to daily indices: `posts_YYYY_MM_DD`.
    *   Older posts are aggregated into monthly indices: `postsmonth_YYYY_MM`.

## Internal Integration: Job System

The module implements a worker pattern to interface with the Mattermost Job Server for background indexing tasks.

### Worker Interface (`IndexerWorker`)
*   **Communication Channel:** `chan<- model.Job` (returned by `JobChannel()`).
*   **Lifecycle Methods:**
    *   `Run()`: Starts the main processing loop for indexing jobs.
    *   `Stop()`: Gracefully terminates the worker.
    *   `DoJob(job model.Job)`: Executes a specific indexing task, handling claiming and progress updates.

### Progress Reporting
The module communicates job status back to the system using the `IndexingProgress` structure:
*   **Fields:** Tracks `TotalCount` and `DoneCount` for Posts, Channels, Users, and Files.
*   **Logic:** Progress is calculated as a percentage of completed items vs. total items, capped at 100%.
*   **Persistence:** Job metadata is updated in the database to allow for job resumption and status tracking.

## Data Exchange Formats (Search Documents)

These structures define the "contract" or schema for documents sent to the search engine.

| Entity | Structure | Key Searchable Fields |
| :--- | :--- | :--- |
| **Post** | `ESPost` | `Message`, `Hashtags`, `FileIds`, `Attachments` (flattened text), `Urls` (extracted via regex). |
| **File** | `ESFile` | `Name` (tokenized), `Content`, `Extension`. |
| **Channel** | `ESChannel` | `Name`, `DisplayName`, `NameSuggestions` (for autocomplete). |
| **User** | `ESUser` | `Username`, `Nickname`, `FirstName`, `LastName`, `Suggestions`. |

### Data Transformation Rules
*   **URL Extraction:** Valid `http`/`https` URLs are extracted from post messages for indexing.
*   **Filename Tokenization:** Hyphens and dots in filenames are replaced with spaces to improve search matching.
*   **Attachment Flattening:** Fields such as `title`, `pretext`, `text`, and `footer` from post attachments are concatenated into a single searchable `Attachments` field.

## Versioning & Compatibility

The module includes a utility for version-based integration logic.
*   **Function:** `GetVersionComponents(version string)`
*   **Format:** Parses "Major.Minor.Patch" strings (e.g., "7.10.2") into integer components.
*   **Purpose:** Used to determine feature compatibility with the connected Elasticsearch or OpenSearch cluster.

## Error Handling

*   **Internal Errors:** Uses `model.AppError` for business logic failures.
*   **Job Failures:** Errors encountered during indexing are logged and reported via `SetJobError`, which updates the job status in the system.
*   **Fallback Logic:** If database count queries fail during a job, the system falls back to stored job data or initial estimates to maintain progress tracking.


---

## Summary

This documentation describes the integration points, data structures, and protocols used by the `server/enterprise/elasticsearch/common` module to communicate with Elasticsearch/OpenSearch and the Mattermost internal job system.
