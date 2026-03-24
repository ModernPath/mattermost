# Code Structure: server/channels/app/properties

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/properties`

---

# Code Structure Documentation: server/channels/app/properties

This module provides the service layer for managing dynamic metadata through property groups, fields, and values within the Channels core subsystem.

## Directory & File Organization

The module is organized into five files, separating the service definition, specific entity logic (groups, fields, values), and unit testing.

| File | Role | Key Components |
| :--- | :--- | :--- |
| `service.go` | **Module Entry & Config** | `PropertyService` struct, `ServiceConfig` struct, `New()` constructor. |
| `property_group.go` | **Group Management** | Logic for registering and retrieving property groups with caching. |
| `property_field.go` | **Field Management** | CRUD, counting, and search operations for property fields. |
| `property_value.go` | **Value Management** | CRUD, batch operations, and search operations for property values. |
| `property_field_test.go` | **Unit Testing** | Tests for field counting logic using mocks. |

## Architectural Patterns

### Service Layer & Facade
The module implements a **Service Layer** pattern where `PropertyService` acts as a **Facade** over three underlying data stores. It abstracts the complexity of persistence and provides a high-level API for the rest of the application.

### Dependency Injection
Initialization follows a strict dependency injection pattern. The `New` constructor requires a `ServiceConfig` containing three specific store interfaces.
- **Validation Rule:** The `validate()` method in `service.go` ensures that `PropertyGroupStore`, `PropertyFieldStore`, and `PropertyValueStore` are all non-nil before the service is instantiated.

### Cache-Aside Pattern
The module utilizes an in-memory cache for property groups to reduce database load.
- **Implementation:** Uses a thread-safe `sync.Map` (`groupCache`) within the `PropertyService`.
- **Logic:** The `Group()` function in `property_group.go` checks the cache first; on a miss, it fetches from the `groupStore` and populates the cache.

### Repository Delegation
The service delegates actual persistence to store interfaces (defined in `github.com/mattermost/mattermost/server/v8/channels/store`). This allows the service to focus on business logic, such as:
- Cascading deletions (e.g., deleting a field also deletes its values in `DeletePropertyField`).
- Enforcing search constraints (e.g., requiring `GroupID` for index optimization).

## Key Components & Responsibilities

### PropertyService (Struct)
The central coordinator for the module.
- **State:** Holds the `groupCache` (`sync.Map`) and references to the three stores.
- **Responsibilities:** Provides the public API for all property-related operations.

### ServiceConfig (Struct)
A configuration container used for dependency injection during service setup.
- **Fields:** `PropertyGroupStore`, `PropertyFieldStore`, `PropertyValueStore`.

### mockPropertyFieldStore (Test Struct)
A mock implementation found in `property_field_test.go` used to isolate business logic during unit tests. It utilizes `github.com/stretchr/testify/mock`.

## Dependency Graph

```mermaid
graph TD
    subgraph Internal_Models
        M[github.com/mattermost/mattermost/server/public/model]
    end

    subgraph Internal_Stores
        S[github.com/mattermost/mattermost/server/v8/channels/store]
    end

    subgraph Module_Files
        SVC[service.go]
        PG[property_group.go]
        PF[property_field.go]
        PV[property_value.go]
        PFT[property_field_test.go]
    end

    SVC --> S
    PG --> M
    PF --> M
    PV --> M
    PFT --> M
    PFT --> PF
```

## Code Patterns & Organization

### Batch Operations
The module explicitly supports batch processing for property values in `property_value.go`. Single-item methods like `UpdatePropertyValue` and `UpsertPropertyValue` are implemented as wrappers that delegate to their batch counterparts (`UpdatePropertyValues`, `UpsertPropertyValues`) and return the first result.

### Error Handling
- **Contextual Wrapping:** `property_group.go` and `property_field.go` use `fmt.Errorf` to wrap store errors with additional context (e.g., identifying which group failed).
- **Direct Propagation:** `property_value.go` tends to propagate errors directly from the underlying store.
- **Validation Errors:** `service.go` returns descriptive errors if required dependencies are missing during initialization.

### Search Optimization Constraints
A recurring pattern in `property_field.go` and `property_value.go` is the enforcement of `GroupID` in search options. The `SearchPropertyFields` and `SearchPropertyValues` methods are designed to ensure database indexes are utilized efficiently by requiring or automatically injecting the `GroupID`.

### Testing Strategy
Tests in `property_field_test.go` utilize **Table-Driven Tests** to verify logic across multiple scenarios (e.g., counting active vs. deleted fields) using a mock store to simulate various database responses and error conditions.


---

## Summary

# Code Structure Documentation: server/channels/app/properties
