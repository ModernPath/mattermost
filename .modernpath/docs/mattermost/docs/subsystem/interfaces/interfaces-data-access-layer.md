# Interfaces: Data Access Layer

**Tier:** subsystem
**Angle:** interfaces
**Target:** `Data Access Layer`

---

# Data Access Layer: Interfaces Documentation

## Subsystem Overview

The Data Access Layer (DAL) subsystem serves as the internal persistence abstraction for the application. It does not expose public-facing REST or GraphQL endpoints but rather provides programmatic interfaces (APIs) following the **Repository pattern** to abstract database specifics from the upper layers of the application.

The subsystem is architected using a **decorator pattern** to implement cross-cutting concerns. Core data access logic is implemented in a concrete SQL store, which is then wrapped by layers responsible for caching, retry logic, and search synchronization.

### Key Architectural Decisions
*   **Repository Pattern:** Interfaces are defined and implemented to abstract database specifics, decoupling the business logic from persistence details.
*   **Decorator Architecture:** Functionality such as local caching, retries, and search synchronization is implemented as distinct layers (decorators) that wrap the base SQL store.
*   **Context Propagation:** Database connection logic, specifically read/write splitting (Master vs. Replica), is managed via context propagation.
*   **Query Builders:** Concrete SQL implementations utilize `Squirrel` (query builder) and `sqlx` (database wrapper).

## Internal APIs and Interfaces

The primary "API" of this subsystem consists of the internal Go interfaces defined for data access.

*   **Repository Interfaces:** The subsystem defines interfaces for data access (Repository pattern). While specific method signatures are not detailed in the provided documentation, the responsibility is to abstract database specifics.
*   **Mock Interfaces:** The `server/channels/store/storetest/mocks` module provides mock implementations, indicating that the interfaces are designed to be mockable for testing purposes.

## External Dependencies and Integrations

The DAL integrates with external systems to persist data and extend search capabilities.

### SQL Database Integration
*   **Technology:** Integrations are built using `sqlx` and `Squirrel`.
*   **Connection Strategy:** The subsystem manages database connections with support for **read/write splitting**. It distinguishes between Master (write) and Replica (read) instances.
*   **Protocol:** Read/write routing is handled via **context propagation**.

### External Search Engines
*   **Module:** `server/channels/store/searchlayer`
*   **Integration Type:** The `searchlayer` module functions as a DAL decorator that wraps the standard SQL store.
*   **Functionality:** It synchronizes data with **external search engines** and provides search-enabled retrieval capabilities.

## Cross-Cutting Concerns & Protocols

The subsystem implements specific behaviors through its decorator layers.

| Layer | Module | Responsibility |
| :--- | :--- | :--- |
| **Retry Logic** | `server/channels/store/retrylayer` | Implements automatic retry mechanisms for data operations. |
| **Local Caching** | `server/channels/store/localcachelayer` | Implements a local caching layer to reduce database load. |
| **Search** | `server/channels/store/searchlayer` | Synchronizes data with external search engines. |
| **Operation Timing** | *Subsystem Level* | Implements operation timing (metrics/logging) via generated decorator layers. |

## Communication Flow

The following diagram illustrates the architectural flow of a data request through the decorator layers to the external systems, based on the provided module documentation.

```mermaid
graph TD
    ClientApp[Application Logic] -->|Calls Repository Interface| SearchLayer[Search Layer]
    
    subgraph "Data Access Layer Decorators"
        SearchLayer -->|Wraps| CacheLayer[Local Cache Layer]
        CacheLayer -->|Wraps| RetryLayer[Retry Layer]
        RetryLayer -->|Wraps| SQLStore[SQL Store]
    end
    
    subgraph "External Integrations"
        SQLStore -->|Read/Write Splitting via Context| SQLDB[(SQL Database)]
        SQLDB -.->|Master| MasterDB[(Master Instance)]
        SQLDB -.->|Replica| ReplicaDB[(Replica Instance)]
        
        SearchLayer -.->|Synchronization| SearchEngine[(External Search Engine)]
    end
    
    style SearchLayer fill:#e1f5fe,stroke:#01579b
    style CacheLayer fill:#e1f5fe,stroke:#01579b
    style RetryLayer fill:#e1f5fe,stroke:#01579b
    style SQLStore fill:#fff9c4,stroke:#fbc02d
```

## Not Determined from Available Documentation

The following details could not be determined from the provided module documentation and are therefore excluded:

*   **REST/GraphQL Endpoints:** No REST or GraphQL endpoints are defined in the provided code snippets. The DAL operates as an internal subsystem.
*   **Request/Response Formats:** Specific JSON or protocol buffer formats for data entities are not defined in the interface summaries.
*   **Authentication/Authorization:** No authentication mechanisms or authorization logic is described in the provided interface documentation.
*   **Error Codes:** Specific error codes or HTTP status returned by this layer are not detailed.
*   **Rate Limiting:** No rate limiting logic is mentioned in the provided summaries.
*   **Event Systems:** No Pub/Sub topics or message handlers are described in the provided text.
*   **Specific Interface Methods:** The specific method names (e.g., `GetUser`, `SaveOrder`) defined in the Repository interfaces are not listed in the summaries.


---

## Summary

# Data Access Layer: Interfaces Documentation
