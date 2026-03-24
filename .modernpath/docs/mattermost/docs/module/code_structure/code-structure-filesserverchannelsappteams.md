# Code Structure: server/channels/app/teams

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/teams`

---

# Code Structure Documentation: `server/channels/app/teams`

This document provides a technical overview of the code organization and architectural patterns within the `teams` module, located in the Channels Core subsystem.

## Module Overview
The `teams` module implements the business logic layer for managing team lifecycles, memberships, and domain-based access control. It follows a service-oriented architecture, encapsulating data access through a repository pattern and utilizing dependency injection for its collaborators.

## Directory & File Organization

The module consists of 7 files, organized by functional responsibility:

| File | Role | Key Components |
| :--- | :--- | :--- |
| `service.go` | Initialization & DI | `TeamService`, `ServiceConfig`, `Users` (interface), `WebHub` (interface) |
| `teams.go` | Core Business Logic | `TeamService` methods (Create, Update, Join, Remove), `UpdateOptions` |
| `utils.go` | Logic Utilities | Domain validation, default channel name generation |
| `errors.go` | Error Definitions | `DomainError` struct, sentinel error variables |
| `teams_test.go` | Integration Tests | Team and membership lifecycle tests |
| `helper_test.go` | Testing Infrastructure | `TestHelper` struct, `mockWebHub`, `Setup` function |
| `main_test.go` | Test Entry Point | `TestMain` function for global test setup |

## Key Components & Responsibilities

### TeamService (`service.go`, `teams.go`)
The central component of the module. It acts as the **Service Layer**, coordinating operations between multiple data stores and external systems (like WebSockets).
- **Responsibilities**: Creating teams with default channels, updating team attributes, managing user membership (join/leave), and enforcing business constraints (e.g., max member counts).
- **Initialization**: Created via the `New` function, which requires a `ServiceConfig` containing all mandatory dependencies.

### ServiceConfig (`service.go`)
A configuration struct used for **Dependency Injection**. It ensures the `TeamService` has access to:
- **Stores**: `TeamStore`, `ChannelStore`, `GroupStore`.
- **Collaborators**: `Users` service interface, `WebHub` for WebSocket events.
- **Context**: Configuration and License accessors.

### Error Handling (`errors.go`)
The module uses both sentinel errors and custom error types:
- **`DomainError`**: A struct implementing the `error` interface, used specifically for email domain restriction violations.
- **Sentinel Errors**: Variables like `AcceptedDomainError` and `MaxMemberCountError` are used for standard business rule violations.

### Utilities (`utils.go`)
Contains stateless logic used by the service:
- **Domain Validation**: Functions to normalize and check email addresses against team-specific or system-wide domain restrictions.
- **Channel Defaults**: Logic to determine which channels (e.g., `town-square`, `off-topic`) should be created for a new team based on experimental configurations.

## Code Patterns & Architectural Decisions

### Dependency Injection & Interface Segregation
The module defines narrow interfaces for its dependencies. For example, the `Users` interface in `service.go` only defines the `GetUser` method, even though the actual user service may be much larger. This decouples the team logic from the full user management implementation.

### Repository Pattern
The `TeamService` does not execute SQL directly. It interacts with various "Store" interfaces (e.g., `ts.store`, `ts.channelStore`), which handle the persistence layer.

### Observer Pattern (WebSocket)
The service utilizes a `WebHub` interface to broadcast real-time updates. For example, in `RemoveTeamMember`, WebSocket events are published to the user and the team before the database update is finalized.

### Test Fixture Pattern
The testing infrastructure uses a `TestHelper` (`helper_test.go`) to manage the lifecycle of a test environment, including:
- In-memory configuration stores.
- Temporary database connections.
- Mocked WebSocket hubs (`mockWebHub`) to prevent side effects during testing.

## Dependency Graph

### Internal Dependencies
The module relies on the following internal components:
- `github.com/mattermost/mattermost/server/public/model`: Core data structures (Team, User, Channel).
- `github.com/mattermost/mattermost/server/v8/channels/store`: Interface definitions for data persistence.
- `github.com/mattermost/mattermost/server/v8/config`: Configuration management.

### External Dependencies
- `github.com/stretchr/testify/require`: Used for assertions in test files.
- `github.com/mattermost/mattermost/server/public/shared/request`: For handling request contexts.
- `github.com/mattermost/mattermost/server/public/shared/mlog`: Logging infrastructure.

## Component Relationships (Mermaid)

```mermaid
graph TD
    subgraph "Teams Module"
        TS[TeamService]
        SC[ServiceConfig]
        UT[Utils]
        ERR[Errors]
    end

    subgraph "External Interfaces"
        WS[WebHub Interface]
        US[Users Interface]
    end

    subgraph "Persistence Layer"
        TStore[TeamStore]
        CStore[ChannelStore]
        GStore[GroupStore]
    end

    TS --> TStore
    TS --> CStore
    TS --> GStore
    TS --> WS
    TS --> US
    TS --> UT
    TS -.-> ERR
    SC --> TS
```

## Entry Points
- **Production**: `New(config ServiceConfig)` in `service.go` is the primary entry point for initializing the service within the application.
- **Testing**: `TestMain` in `main_test.go` initializes the testing environment via `testlib.MainHelper`.


---

## Summary

# Code Structure Documentation: `server/channels/app/teams`
