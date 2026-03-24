# Overview: server/enterprise/elasticsearch/common

**Tier:** module
**Angle:** overview
**Target:** `server/enterprise/elasticsearch/common`

---

# Executive Summary

The `server/enterprise/elasticsearch/common` module provides the foundational infrastructure for integrating enterprise-grade search capabilities into the platform. Its primary role is to bridge the gap between the application's core data—such as messages, files, users, and channels—and specialized search engines like Elasticsearch and OpenSearch. By defining how data is transformed, structured, and synchronized, this module enables high-performance, full-text search across large volumes of organizational data.

This module delivers value through three main pillars:
1.  **Search Relevance:** It implements sophisticated text analysis, including specialized support for Korean, Japanese, and Chinese languages, ensuring that search results are accurate across global teams.
2.  **System Reliability:** It features a robust background indexing worker that manages data synchronization without impacting the end-user experience. This includes progress tracking, error recovery, and the ability to resume interrupted tasks.
3.  **Scalability:** The module uses time-based index aggregation (sorting data into daily or monthly buckets) and bulk processing to ensure the search infrastructure remains performant as the volume of data grows.

# Business Purpose and Goals

The primary business purpose of this module is to provide a scalable and reliable search experience for Enterprise-tier users. Based on the implemented logic, the goals include:
*   **Comprehensive Data Discovery:** Ensuring that all relevant entities (Posts, Files, Channels, and Users) are searchable, including metadata like hashtags, URLs, and file attachment contents.
*   **Operational Visibility:** Providing administrators with clear metrics on indexing progress and job status.
*   **Resource Efficiency:** Optimizing search engine performance through configurable shard/replica settings and efficient bulk data transfers.
*   **Global Compatibility:** Supporting multilingual workforces through specialized language analyzers.

# Key Capabilities and Features

*   **Asynchronous Bulk Indexing:** A dedicated background worker (`IndexerWorker`) handles the heavy lifting of synchronizing database records with the search engine. It supports batching, cancellation, and resumption of jobs.
*   **Multilingual Text Analysis:** Built-in support for advanced tokenizers, specifically:
    *   **Nori** for Korean.
    *   **Kuromoji** for Japanese.
    *   **SmartCN** for Chinese.
*   **Smart Content Extraction:** Automatically extracts and indexes specific content types to improve search hits, such as:
    *   URLs from messages.
    *   Hashtags (normalized via ICU normalization).
    *   Text from file attachments (pretext, titles, footers, and field values).
*   **Time-Based Index Management:** Automatically routes data to different indices based on age (e.g., daily indices for recent posts and monthly indices for older data) to optimize search speed and storage.
*   **Autocomplete Optimization:** Generates specific "suggestion" strings for users and channels to power fast, type-ahead search results.

# Target Audience/Users

Not explicitly documented in the codebase; however, the presence of license checks for "Elasticsearch" features and its location within the "Enterprise" directory indicates this module is intended for **Enterprise-tier organizations** and **System Administrators** managing large-scale deployments.

# Business Domain Context

This module operates within the **Enterprise Search and Information Retrieval** domain. It focuses on transforming standard communication data into a format optimized for high-speed indexing and complex querying.

# High-Level Architecture

The module consists of several interacting components that manage the data lifecycle for search:

*   **Data Transformation Layer:** Converts standard application models (e.g., `model.Post`) into search-engine-optimized documents (e.g., `ESPost`).
*   **Template Engine:** Defines the "schema" for the search engine, including mappings, shard configurations, and custom filters.
*   **Indexing Worker:** A background process that executes the synchronization jobs, tracking progress from 0% to 100%.
*   **Utility Layer:** Handles version compatibility checks and index naming strategies.

# Technology Stack Summary

*   **Programming Language:** Go
*   **Search Engine Integration:** Elasticsearch (v8) and OpenSearch.
*   **Data Formats:** JSON (for document storage), XML (detected in data transformation).
*   **Key Libraries:** `github.com/elastic/go-elasticsearch/v8`.

# Key Metrics and Scale Information

*   **Processing Limits:** Maximum line length for text processing is capped at **10,000 characters**.
*   **Bulk Performance:** Data is flushed to the search engine every **5 seconds** or when the buffer reaches **10 MiB**.
*   **Aggregation Cutoff:** The system uses a **7-day threshold** to determine whether to route posts to daily or monthly indices.
*   **Progress Accuracy:** The indexing worker calculates completion based on the total count of enabled entities (Posts, Channels, Users, and Files), ensuring progress never exceeds 100%.


---

## Summary

# Executive Summary
