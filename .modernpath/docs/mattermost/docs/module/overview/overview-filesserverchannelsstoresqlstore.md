# Overview: server/channels/store/sqlstore

**Tier:** module
**Angle:** overview
**Target:** `server/channels/store/sqlstore`

---

# Executive Summary

The **SQL Store** module serves as the foundational Data Access Layer for the system, responsible for the persistent storage and retrieval of all core business data. It abstracts the complexities of database interactions, ensuring data integrity, consistency, and availability for critical entities such as Users, Channels, Posts, and Teams. By managing the lifecycle of these entities—from creation and updates to archival and deletion—the module enables the core functionality of the platform, including real-time messaging, team collaboration, and system administration.

Beyond basic storage, this module provides sophisticated business capabilities directly at the data layer. It supports regulatory compliance through detailed audit trails and message export features, ensures security via immutable access control policies and versioning, and facilitates system extensibility through flexible key-value storage and plugin configurations. The module is designed to handle high-volume operations efficiently, utilizing techniques like read replicas, cursor-based pagination for large datasets, and background job processing to maintain system performance and reliability.

## Business Purpose and Goals

Based on the implemented code logic, the module is designed to achieve the following goals:

*   **Data Integrity and Consistency:** Enforce strict validation rules on data entry (e.g., unique usernames/emails, valid message sizes) and manage complex state transitions (e.g., user deactivation, job status updates) to ensure the database remains in a valid state.
*   **Regulatory Compliance and Auditing:** Provide robust mechanisms for tracking user activity (channel member history), exporting message data for legal holds or compliance reviews, and enforcing data retention policies.
*   **Security and Governance:** Manage access control through versioned, immutable policies and resolve complex permission schemes to ensure users only have access to appropriate resources.
*   **Operational Resilience:** Support high availability and scalability through database read replicas and manage background tasks (jobs) reliably using optimistic locking to prevent duplicate execution.
*   **Extensibility:** Allow the system to store arbitrary metadata and configurations (properties, plugin settings) without requiring schema changes, supporting future feature growth.

## Key Capabilities and Features

The module provides a wide range of capabilities evidenced by the implemented code:

### Communication and Collaboration
*   **Messaging:** Manages the persistence of posts, including support for threaded conversations, "burn-on-read" messages, and scheduled posts for future delivery.
*   **Draft Management:** Automatically saves and retrieves message drafts, including cleanup routines for orphaned or empty drafts.
*   **Channel Organization:** Handles channel creation, membership, and organization features like sidebar categories (Favorites, Channels, DMs) and channel bookmarks.

### Security and Access Control
*   **Access Policies:** Manages access control policies with a versioning system where updates create new revisions and archive old ones, ensuring an immutable history of security rules.
*   **Authentication:** Supports OAuth 2.0 flows by persisting applications, access tokens, and authorization codes. Manages secure tokens for password resets and email verification.
*   **User Management:** Handles user lifecycles, including specific workflows for deactivating guests and magic link users, as well as protecting sensitive fields during updates.

### Compliance and Data Governance
*   **Auditing:** Exports posts and messages for compliance purposes, supporting filtering by keywords, emails, and date ranges across both channels and direct messages.
*   **History Tracking:** Records detailed logs of when users join and leave channels, with fallback logic for historical data predating the tracking system.
*   **Content Moderation:** Persists settings for content flagging and reviewer assignments to support moderation workflows.

### System Integration and Extensibility
*   **Webhooks:** Manages incoming and outgoing webhooks to facilitate integrations with external systems.
*   **Plugin Support:** Provides a key-value store for plugin configurations, allowing dynamic extension of system capabilities.
*   **Background Jobs:** Manages the queue and state of background jobs, ensuring tasks like data exports or maintenance run efficiently without duplication.

## Target Audience

*   **Not explicitly documented:** The code does not explicitly define user personas or target audiences. It serves as the backend infrastructure for the broader application.

## Business Domain Context

The module operates within the domain of **Enterprise Collaboration and Messaging**. It manages data related to:
*   **Organizational Structure:** Teams, Channels, and User Groups.
*   **Communication Streams:** Posts, Threads, and Direct Messages.
*   **Identity and Access:** Users, Roles, Schemes, and Authentication tokens.
*   **Governance:** Compliance exports, Audit logs, and Retention policies.

## High-Level Architecture

The module follows a Repository pattern centered around a main `SqlStore` coordinator that aggregates specific sub-stores for different domain entities.

```mermaid
graph TD
    A[Application Layer] -->|Requests Data| B(SqlStore Coordinator)
    
    subgraph "SQL Store Module"
        B -->|Manages| C{Database Connections}
        C -->|Master| D[(Primary DB)]
        C -->|Replica| E[(Read Replica DB)]
        
        B -->|Aggregates| F[Sub-Stores]
        
        subgraph "Domain Sub-Stores"
            F --> F1[User Store]
            F --> F2[Channel Store]
            F --> F3[Post Store]
            F --> F4[Team Store]
            F --> F5[Compliance Store]
            F --> F6[Thread Store]
            F --> F7[Job Store]
            F --> F8[Webhook Store]
            F --> F9[OAuth Store]
            F --> F10[Others...]
        end
    end
```

## Technology Stack Summary

*   **Language:** Go (Golang)
*   **Database:** PostgreSQL (Version 14.0 or higher explicitly required)
*   **Database Driver:** `lib/pq` (Native PostgreSQL interface)
*   **Query Building:** `Squirrel` (Used for constructing type-safe SQL queries)
*   **Database Extension:** `sqlx` (Provides a set of extensions on Go's standard database/sql library)
*   **Migration Tool:** `golang-migrate/migrate` and `morph` (Used for managing schema versions)

## Key Metrics and Scale Information

*   **Total Lines of Code:** 40,648
*   **Files in Module:** 131
*   **Database Constraints:** The system enforces a minimum requirement of PostgreSQL version 14.0 to function correctly.
*   **Data Handling:** The implementation explicitly utilizes cursor-based pagination and read replicas to handle large datasets and high query volumes efficiently.


---

## Summary

# Executive Summary
