# Code Structure: server/enterprise/elasticsearch/common

**Tier:** module
**Angle:** code_structure
**Target:** `server/enterprise/elasticsearch/common`

---

# Code Structure Documentation: server/enterprise/elasticsearch/common

This module provides the core data structures, transformation logic, and background worker implementation for the Enterprise Elasticsearch/OpenSearch integration. It is responsible for converting Mattermost domain models into search-optimized documents and managing the bulk indexing lifecycle.

## Directory & File Organization

The module consists of 7 files, organized by functional responsibility:

| File | Responsibility |
| :--- | :--- |
| `common.go` | Defines search document schemas (DTOs) and factory functions for model transformation. |
| `templates.go` | Constructs Elasticsearch index templates, mappings, and language-specific analyzers. |
| `indexing_job.go` | Implements the background worker logic for bulk indexing operations. |
| `version.go` | Provides utility functions for parsing software version strings. |
| `common_test.go` | Unit tests for data transformation and index naming logic. |
| `indexing_job_test.go` | Unit tests for the indexing worker, progress tracking, and fallback logic. |
| `version_test.go` | Unit tests for version parsing utilities. |

## Key Components & Responsibilities

### Data Modeling (`common.go`)
The module defines specialized "ES" versions of core entities designed for search engine compatibility:
- **`ESPost`**: Contains message content, metadata, extracted URLs, hashtags, and flattened attachment text.
- **`ESFile`**: Includes file content and tokenized filename variations for improved searchability.
- **`ESChannel`**: Stores channel metadata and member IDs, including name suggestions for autocomplete.
- **`ESUser`**: Contains user roles and multiple suggestion strings (username, nickname, full name) for search-as-you-type functionality.

### Index Configuration (`templates.go`)
This component uses the **Builder Pattern** and **Functional Options Pattern** to generate `putindextemplate.Request` objects.
- **Analyzers**: Supports multilingual search via options like `WithNoriAnalyzer` (Korean), `WithKuromojiAnalyzer` (Japanese), and `WithSmartCNAnalyzer` (Chinese).
- **Custom Filters**: Implements `mm_hashtag` normalizers and character filters to strip underscores and handle ICU normalization.
- **Mappings**: Defines field types (text, keyword, long) and shard/replica counts based on `ElasticsearchSettings`.

### Background Processing (`indexing_job.go`)
The **Worker Pattern** is used to synchronize the database with the search engine.
- **`IndexerWorker`**: A struct that manages the lifecycle of indexing jobs. It uses **Dependency Injection** for the job server, logger, and bulk processor callbacks.
- **`IndexingProgress`**: Tracks the state of a job, including completed/total counts and last processed IDs for posts, channels, users, and files.
- **Progress Calculation**: Logic ensures progress is capped at 100% and provides fallback mechanisms (using stored job data) if database count queries fail.

## Logic & Architectural Patterns

### 1. Factory Pattern (Data Transformation)
The module provides explicit conversion functions to transform domain models into search documents:
- `ESPostFromPostForIndexing`: Extracts URLs and flattens complex attachments into searchable text.
- `ESUserFromUserAndTeams`: Generates suggestion arrays for autocomplete.
- `splitFilenameWords`: A utility that tokenizes filenames by replacing dots and hyphens with spaces.

### 2. Time-Based Index Naming
The module implements a routing strategy for post indices:
- **Daily Indices**: Posts newer than a specific cutoff (e.g., 7 days) are routed to `posts_YYYY_MM_DD`.
- **Monthly Indices**: Older posts are aggregated into `postsmonth_YYYY_MM`.

### 3. Bulk Indexing Constraints
The system enforces specific performance and data integrity constraints:
- **`MaxLineLength`**: Processing is limited to 10,000 characters.
- **`BulkFlushInterval`**: Flushes occur every 5 seconds.
- **`BulkFlushBytes`**: Flushes occur at a 10 MiB threshold.

## Dependency Graph

```mermaid
graph TD
    subgraph Internal_Dependencies
        M[server/public/model]
        ML[server/public/shared/mlog]
        S[server/v8/channels/store]
        J[server/v8/channels/jobs]
        SE[server/v8/platform/services/searchengine]
    end

    subgraph External_Dependencies
        ES_API[github.com/elastic/go-elasticsearch/v8/typedapi]
        TESTIFY[github.com/stretchr/testify]
    end

    common.go --> M
    common.go --> SE
    
    templates.go --> ES_API
    templates.go --> M
    
    indexing_job.go --> M
    indexing_job.go --> S
    indexing_job.go --> J
    indexing_job.go --> ML
    
    indexing_job_test.go --> TESTIFY
```

## External Dependencies

| Dependency | Purpose |
| :--- | :--- |
| `github.com/elastic/go-elasticsearch/v8` | Provides typed API structures for index templates and mappings. |
| `github.com/stretchr/testify` | Used for assertions and mocking in test files. |
| `strconv`, `strings`, `regexp` | Standard library tools for version parsing, filename tokenization, and URL extraction. |
| `encoding/json`, `encoding/xml` | Used for serializing search documents and parsing metadata. |

## Entry Points
- **`NewIndexerWorker`**: The primary constructor for initializing the background indexing service.
- **`GetPostTemplate`, `GetUserTemplate`, etc.**: Entry points for retrieving the Elasticsearch configuration required during index initialization.
- **`ESPostFromPost`**: The main transformation entry point for individual document indexing.


---

## Summary

# Code Structure Documentation: server/enterprise/elasticsearch/common
