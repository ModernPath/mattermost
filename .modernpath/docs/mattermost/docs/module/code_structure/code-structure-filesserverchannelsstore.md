# Code Structure: server/channels/store

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store`

---

# Code Structure Documentation: `server/channels/store`

## Module Overview
This module implements the **Data Access Layer** for the Channels subsystem using a **Layered Architecture**. It centers on a core set of Go interfaces (`Store` and sub-store interfaces) that define contracts for data persistence. The module utilizes **Code Generation** to automatically create cross-cutting wrapper layers (specifically Timer and Retry layers) that decorate these interfaces.

The architecture follows the **Repository Pattern** and **Interface Segregation**, separating the definition of operations from their implementation. It includes structured error handling, context propagation for database routing, and utilities for generating boilerplate code.

## Directory Structure

The module is organized into a root directory containing core definitions and a subdirectory for generated code.

```text
server/channels/store/
├── .mockery.yaml              # Configuration for generating mock interfaces
├── constants.go               # String constants for errors and feature flags
├── context.go                 # Context utilities for database routing (Master/Replica)
├── context_test.go            # Unit tests for context propagation
├── doc.go                     # Architectural documentation for the package
├── errors.go                  # Custom error type definitions
├── errors_test.go             # Unit tests for error formatting
├── layer_generators/
│   └── main.go                # Code generator for Retry and Timer layers
├── store.go                   # Core interface definitions (Store, sub-stores)
└── timerlayer/
    └── timerlayer.go          # Generated Timer layer implementation
```

## Key Components & Responsibilities

### 1. Core Interfaces (`store.go`)
The primary entry point for the data access layer is defined here.

*   **`Store` Interface**: Acts as a facade that aggregates numerous sub-store interfaces (e.g., `TeamStore`, `ChannelStore`, `UserStore`). It provides a unified API for persistence, caching, database connections, and integrity checks.
*   **Sub-Store Interfaces**: Granular interfaces defining operations for specific domains.
    *   `RetentionPolicyStore`: Manages data retention policies.
    *   `TeamStore`: Manages teams and members.
    *   `ChannelStore`: Manages channels and sidebars.
*   **`StoreResult` Struct**: A generic wrapper struct containing a data payload and an `NErr` (error) field, used during AppError migration strategies.

### 2. Layered Architecture (`timerlayer/timerlayer.go`)
The module implements a decorator pattern via generated layers.

*   **`TimerLayer` Struct**: The root struct that aggregates all store interfaces and holds a reference to a `Metrics` interface.
*   **Wrapper Structs**: For every sub-store interface (e.g., `TimerLayerChannelStore`, `TimerLayerUserStore`), a corresponding wrapper struct exists. These hold a reference to the root `TimerLayer` and return the specific store implementation.
*   **Purpose**: This layer provides cross-cutting concerns—specifically timing or metrics instrumentation—across all store operations.

### 3. Error Handling (`errors.go`)
Defines structured error types to provide rich metadata for data access failures.

*   **Custom Error Types**:
    *   `ErrInvalidInput`: Contains Entity, Field, and Value.
    *   `ErrNotFound`: Contains Resource and ID.
    *   `ErrConflict`: Contains Resource and metadata.
    *   `ErrLimitExceeded`, `ErrOutOfBounds`, `ErrNotImplemented`, `ErrUniqueConstraint`.
*   **Patterns**: Implements Go's error wrapping pattern (`Wrap()`, `Unwrap()`) and provides type-safe assertion helpers (e.g., `IsErrNotFound()`).

### 4. Context Management (`context.go`)
Utilities for managing database routing preferences within request contexts.

*   **`storeContextKey` / `contextValue`**: Custom types used to avoid collisions in context values.
*   **Functions**:
    *   `WithMaster`: (Deprecated) Adds a flag to `context.Context` to use the master DB.
    *   `RequestContextWithMaster`: Adds a flag to `request.CTX` to use the master DB.
    *   `HasMaster`: Checks if the master DB flag is set on a context.

### 5. Code Generation (`layer_generators/main.go`)
Automates the creation of boilerplate layers.

*   **Mechanism**: Parses `store.go` using the Abstract Syntax Tree (AST) to extract interface metadata (methods, signatures, parameters).
*   **Process**: Uses text templates to generate code for the Retry and Timer layers based on the extracted metadata.
*   **Key Functions**:
    *   `extractStoreMetadata`: Parses AST to build `storeMetadata`.
    *   `buildRetryLayer`: Generates and writes `retrylayer/retrylayer.go`.
    *   `buildTimerLayer`: Generates and writes `timerlayer/timerlayer.go`.

### 6. Configuration (`.mockery.yaml`)
Configures the `mockery` tool to generate mock implementations for testing.

*   **Target**: All interfaces matching `.*Store`.
*   **Output**: `channels/store/storetest/mocks`.

## Code Patterns & Architectural Decisions

*   **Repository Pattern**: The `Store` and sub-store interfaces abstract the underlying data storage mechanisms.
*   **Interface Segregation**: Distinct interfaces for different domains (e.g., `BotStore`, `EmojiStore`) rather than a single monolithic interface.
*   **Decorator Pattern**: The generated layers (`TimerLayer`, `RetryLayer`) wrap the core store implementations to add functionality (instrumentation, retry logic) without modifying the core code.
*   **Code Generation**: Heavily relies on generating boilerplate code from AST parsing to ensure consistency between the interface definitions and the wrapper layers.
*   **Generic Types**: Usage of `StoreResult` as a generic wrapper for operation results.

## Dependency Graph

### Internal Dependencies
*   `github.com/mattermost/mattermost/server/public/model`: Referenced for domain models.
*   `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging utilities.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context types.
*   `github.com/mattermost/mattermost/server/v8/einterfaces`: External interfaces referenced by the timer layer.

### Runtime Dependencies
*   `context`: For context propagation.
*   `database/sql`: For database operations.
*   `time`: For time-related operations.
*   `go/ast`, `go/parser`, `text/template`: Used by the code generator.

### Testing Dependencies
*   `github.com/stretchr/testify/assert`: Assertion library for unit tests.

## Architecture Visualization

```mermaid
classDiagram
    class Store {
        <<Interface>>
        +TeamStore
        +ChannelStore
        +UserStore
        +RetentionPolicyStore
    }

    class TimerLayer {
        +Metrics
        +AccessControlPolicy()
        +Channel()
        +User()
    }

    class TimerLayerChannelStore {
        +root: TimerLayer
    }

    class StoreResult {
        +Data
        +NErr
    }

    class ErrNotFound {
        +Resource
        +ID
        +Error()
        +Wrap()
        +IsErrNotFound()
    }

    Store <|-- TimerLayer : Implements
    TimerLayer *-- TimerLayerChannelStore : Composes
    StoreResult <-- Store : Returns
    ErrNotFound ..> Store : Used by
```

## Entry Points
*   **Definition**: `server/channels/store/store.go` (The `Store` interface).
*   **Generation**: `server/channels/store/layer_generators/main.go` (Run to build layers).
*   **Configuration**: `.mockery.yaml` (Run to build mocks).


---

## Summary

# Code Structure Documentation: `server/channels/store`
