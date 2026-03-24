# Code Structure: server/platform/services/searchengine

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/searchengine`

---

# Code Structure Documentation: `server/platform/services/searchengine`

## Module Overview
This module provides a Go-based abstraction layer for search engine operations within the platform. It implements a Broker pattern to manage search engine selection and configuration, defines a standardized interface for search implementations, and provides utility functions for generating search autocompletion suggestions. The module is structured to support pluggable search backends (e.g., Elasticsearch) and includes generated mocks for unit testing.

## Directory Structure
The module consists of 7 files organized into Go source code, test files, configuration, and a generated mocks directory.

```text
server/platform/services/searchengine/
├── .mockery.yaml                    # Configuration for mockery code generation
├── interface.go                     # Core abstraction defining SearchEngineInterface
├── searchengine.go                  # Broker implementation for engine management
├── utils.go                         # Utility functions for search term manipulation
├── mocks/
│   └── SearchEngineInterface.go     # Auto-generated mock implementation
├── searchengine_test.go             # Unit tests for the Broker logic
└── utils_test.go                    # Unit tests for utility functions
```

## Key Components & Responsibilities

### 1. `Broker` (`searchengine.go`)
The central manager for search engine instances.
*   **Responsibilities:** Manages the registration of search engines (specifically Elasticsearch), propagates configuration updates, and determines the active search engine based on configuration flags.
*   **Key Functions:**
    *   `NewBroker`: Factory function to initialize a Broker with configuration.
    *   `RegisterElasticsearchEngine`: Registers an Elasticsearch implementation.
    *   `UpdateConfig`: Updates configuration for the broker and registered engines.
    *   `ActiveEngine`: Returns the name of the active engine ('elasticsearch', 'database', or 'none').

### 2. `SearchEngineInterface` (`interface.go`)
The primary contract defining the behavior required by any search engine implementation.
*   **Responsibilities:** Defines methods for lifecycle management (Start, Stop), configuration, feature availability checks (IsEnabled, IsActive), and CRUD operations for Posts, Channels, Users, and Files.
*   **Key Method Groups:**
    *   **Lifecycle:** `Start`, `Stop`, `UpdateConfig`.
    *   **Status:** `GetVersion`, `IsActive`, `IsIndexingEnabled`.
    *   **Indexing:** `IndexPost`, `IndexUser`, `IndexChannel`, `IndexFile`.
    *   **Searching:** `SearchPosts`, `SearchUsersInChannel`, `SearchFiles`.
    *   **Deletion:** `DeletePost`, `DeleteUser`, `DeleteChannel`, `PurgeIndexes`.
    *   **Maintenance:** `DataRetentionDeleteIndexes`, `RefreshIndexes`.

### 3. Utilities (`utils.go`)
Helper functions for text processing related to search features.
*   **Responsibilities:** Manipulates search terms to generate autocompletion suggestions by splitting strings and reconstructing partial suffixes.
*   **Key Functions:**
    *   `GetSuggestionInputsSplitBy`: Generates suggestion strings based on a single delimiter.
    *   `GetSuggestionInputsSplitByMultiple`: Aggregates suggestions across multiple delimiters (spaces, dots, dashes).
*   **Data Structures:** `EmailRegex` (compiled regular expression).

### 4. Mocks (`mocks/SearchEngineInterface.go`)
Auto-generated test double for the `SearchEngineInterface`.
*   **Responsibilities:** Provides a mock struct that implements all interface methods to simulate search engine behavior in unit tests without a real backend.
*   **Generation Tool:** Created via `mockery` as configured in `.mockery.yaml`.

## Architectural Patterns

### Broker Pattern
Implemented in `searchengine.go`, the `Broker` struct decouples search consumers from specific search implementations. It holds references to engine implementations and determines which engine to use based on runtime configuration.

### Interface Segregation & Dependency Inversion
The `SearchEngineInterface` in `interface.go` defines a comprehensive contract. High-level modules depend on this abstraction rather than concrete implementations, allowing different search backends (like Elasticsearch or a database fallback) to be swapped without changing consumer code.

### Mock Object Pattern
The `mocks/SearchEngineInterface.go` file provides a concrete implementation of the interface intended solely for testing. It allows tests to verify interactions (method calls, arguments) with the search engine layer.

## Dependency Graph

The module relies on internal platform models and external testing libraries.

```mermaid
graph TD
    subgraph "Search Engine Module"
        A[searchengine.go<br/>Broker] -->|implements| B[interface.go<br/>SearchEngineInterface]
        C[mocks/SearchEngineInterface.go] -->|implements| B
        D[utils.go] -.->|uses| E[channels/utils]
        F[searchengine_test.go] -->|tests| A
        F -->|uses| C
        G[utils_test.go] -->|tests| D
    end

    subgraph "Internal Dependencies"
        E[github.com/mattermost/.../channels/utils]
        M[github.com/mattermost/.../public/model]
        R[github.com/mattermost/.../shared/request]
    end

    subgraph "External Dependencies"
        T1[github.com/stretchr/testify/assert]
        T2[github.com/stretchr/testify/mock]
    end

    A -->|uses| M
    B -->|uses| M
    B -->|uses| R
    C -->|uses| T2
    C -->|uses| M
    C -->|uses| R
    F -->|uses| T1
    F -->|uses| T2
    G -->|uses| T1
```

### External Dependencies
*   **`github.com/stretchr/testify/assert`**: Used in test files (`searchengine_test.go`, `utils_test.go`) for assertion validation.
*   **`github.com/stretchr/testify/mock`**: Used by the generated mock file (`mocks/SearchEngineInterface.go`) and test files to provide mocking capabilities.

### Internal Dependencies
*   **`github.com/mattermost/mattermost/server/public/model`**: Used extensively across `interface.go`, `searchengine.go`, and mocks for data structures (e.g., `*model.AppError`, `*model.Config`) and entity types.
*   **`github.com/mattermost/mattermost/server/public/shared/request`**: Imported in `interface.go` and mocks, likely for context handling in search operations.
*   **`github.com/mattermost/mattermost/server/v8/channels/utils`**: Imported in `utils.go`.

## Build Configuration & Tooling

### Code Generation (`.mockery.yaml`)
*   **Tool:** `mockery`
*   **Purpose:** Automatically generates mock implementations for interfaces.
*   **Configuration Details:**
    *   Target: All interfaces in the `searchengine` package.
    *   Output: `mocks/` directory.
    *   Naming: Specifies output file name and package name conventions.
*   **Usage:** Developers are instructed to use a specific `make` command to regenerate mocks when the interface changes.

## Code Organization & Layering

1.  **Abstraction Layer:** `interface.go` sits at the top, defining the contract.
2.  **Management Layer:** `searchengine.go` contains the `Broker` which orchestrates access to implementations defined in the abstraction layer.
3.  **Utility Layer:** `utils.go` provides standalone helper functions that do not depend on the search engine interfaces, serving generic text processing needs.
4.  **Test Layer:** Test files (`*_test.go`) and the `mocks/` directory are separated to support testing without affecting production code logic.
5.  **Generated Code:** The `mocks/` directory contains code that is not manually edited but generated based on the configuration in `.mockery.yaml`.


---

## Summary

# Code Structure Documentation: `server/platform/services/searchengine`
