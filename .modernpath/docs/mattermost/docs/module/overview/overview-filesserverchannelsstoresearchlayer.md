# Overview: server/channels/store/searchlayer

**Tier:** module
**Angle:** overview
**Target:** `server/channels/store/searchlayer`

---

# Module Overview: Search Layer Store

## Executive Summary
The `searchlayer` module serves as a critical synchronization and retrieval bridge between the platform's primary relational database and external search engines (such as Elasticsearch or OpenSearch). Its primary purpose is to ensure that as users create posts, upload files, join teams, or modify channels, these changes are immediately reflected in the search index. This enables high-performance, full-text search capabilities that go beyond the limitations of standard database queries.

By implementing a decorator pattern, this module wraps the standard data access layer. It transparently intercepts data modifications—such as saving a new message or updating a user profile—and triggers the necessary indexing operations. This design provides a resilient search experience: if an external search engine becomes unavailable or is disabled, the system automatically falls back to traditional database searching to ensure uninterrupted service for the end user.

## Business Purpose and Goals
The core business objective of this module is to provide a unified, permission-aware search interface across the entire communication platform. Key goals evidenced in the code include:
*   **Data Consistency:** Maintaining a near real-time synchronization between the "source of truth" (the SQL database) and the search engine.
*   **Search Resiliency:** Ensuring search functionality remains operational through automated fallbacks to the database when search engines fail.
*   **Security & Privacy:** Enforcing strict access controls so that search results only include content (channels, posts, and files) that the searching user is authorized to view.
*   **Performance:** Offloading complex search and autocomplete queries from the primary database to dedicated search infrastructure.

## Key Capabilities and Features
*   **Comprehensive Content Indexing:** Automatically indexes posts, file metadata, file content, channels, and user profiles.
*   **Intelligent Post Filtering:** Explicitly excludes "burn on read" post types from the search index to maintain message security and privacy.
*   **Permission-Aware Retrieval:** Filters search results based on a user’s channel memberships and team access, ensuring they cannot discover private content they don't have permission to see.
*   **Dynamic Autocompletion:** Provides fast autocompletion for users and channels, supporting both team-specific and system-wide contexts.
*   **Automated Lifecycle Management:** Handles the removal of data from search indices when files, posts, or users are deleted (including bulk deletions and permanent wipes).
*   **Membership-Driven Re-indexing:** Triggers re-indexing of users and channels whenever team or channel memberships change to keep search permissions accurate.
*   **Search Term Sanitization:** Normalizes user input (e.g., removing leading '@' symbols) to ensure consistent search results.

## Business Domain Context
This module operates within the **Data Access Layer** of a team collaboration and messaging platform. It specifically manages the domain entities of **Posts, Channels, Teams, Users, and Files**, focusing on their discoverability and retrieval.

## High-Level Architecture
The search layer acts as a proxy between the application logic and the underlying storage systems. 

1.  **Application Request:** A request to save or search for data is made.
2.  **Search Layer (Decorator):** The `SearchStore` intercepts the request.
3.  **Database Operation:** The data is first committed to the primary SQL database.
4.  **Search Engine Synchronization:** Upon a successful database write, the layer triggers an indexing update to the external Search Engine (Elasticsearch/OpenSearch).
5.  **Search Execution:** When searching, the layer attempts to use the Search Engine first for speed and features, falling back to the SQL Database if the engine is unavailable.

## Technology Stack Summary
*   **Language:** Go
*   **Primary Data Store:** SQL-based database (interfaced via `store` package)
*   **Search Engines:** External engines supported via the `searchengine` platform service (e.g., Elasticsearch, OpenSearch)
*   **Concurrency:** Utilizes Go routines for asynchronous indexing and atomic configuration updates.

## Key Business Rules
*   **Indexing Constraints:** Files are only indexed if they are associated with a specific post or a designated owner.
*   **Privacy Rules:** Posts marked as "burn on read" are never sent to the search engine index.
*   **Channel Transitions:** If a channel changes from Public to Private, the system triggers a bulk re-index of all posts within that channel to update security metadata.
*   **Search Fallback:** If search engines are disabled in the system configuration, the system must return an empty list or fall back to SQL search rather than failing the request.


---

## Summary

# Module Overview: Search Layer Store
