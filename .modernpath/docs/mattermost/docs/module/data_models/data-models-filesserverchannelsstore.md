# Data Models: server/channels/store

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store`

---

# Data Models Documentation: `server/channels/store`

## Overview
The `server/channels/store` module serves as the Data Access Layer (DAL) for the Channels Core subsystem. It defines the contracts for data persistence through a collection of interfaces (e.g., `Store`, `ChannelStore`, `UserStore`) rather than explicit database schemas or domain entity structs.

The module implements a **Layered Architecture** using the Decorator pattern. The layers include:
1.  **Timer Layer**: Instrumentation for operation timing.
2.  **Retry Layer**: Automatic retry logic for deadlocks.
3.  **Local Cache**: Caching strategies with LRU implementation.
4.  **Search Layer**: Integration with search engines (Elasticsearch and Bleve).
5.  **SQL Store**: The underlying database interaction layer.

**Note:** The provided files define the *contracts* (interfaces) and *infrastructure* (wrappers, errors, generators) for data access. They do not contain the explicit SQL schema definitions (e.g., `CREATE TABLE` statements) or the Go struct definitions for domain entities (e.g., `User`, `Channel`, `Post`). These are referenced via interfaces but defined elsewhere.

---

## Core Data Structures

### StoreResult
**File:** `server/channels/store/store.go`

A generic wrapper struct used to standardize the return values of store operations. This structure facilitates the migration of error handling strategies by encapsulating both the data payload and error information.

| Field | Type | Description |
| :--- | :--- | :--- |
| `Data` | `any` | The data payload returned by the store operation. |
| `NErr` | `error` | The error field, used during AppError migration. |

---

## Error Data Structures

The module defines a set of structured error types in `server/channels/store/errors.go` to provide rich metadata about data access failures. These errors support Go's error wrapping pattern.

### ErrInvalidInput
Represents a failure due to invalid input parameters.

| Field | Type | Description |
| :--- | :--- | :--- |
| `Entity` | `string` | The type of entity being manipulated. |
| `Field` | `string` | The specific field that caused the validation error. |
| `Value` | `any` | The invalid value that was provided. |
| `err` | `error` | The underlying wrapped error. |

### ErrLimitExceeded
Represents a failure where a quantitative limit was surpassed.

| Field | Type | Description |
| :--- | :--- | :--- |
| `What` | `string` | Description of what exceeded the limit. |
| `Count` | `int` | The count that exceeded the limit. |
| `meta` | `map[string]any` | Additional metadata about the limit event. |

### ErrConflict
Represents a conflict in data state (e.g., concurrent modification).

| Field | Type | Description |
| :--- | :--- | :--- |
| `Resource` | `string` | The resource involved in the conflict. |
| `err` | `error` | The underlying internal error. |
| `meta` | `map[string]any` | Additional metadata about the conflict. |

### ErrNotFound
Represents a failure to locate a specific resource.

| Field | Type | Description |
| :--- | :--- | :--- |
| `resource` | `string` | The type of resource that was not found. |
| `ID` | `string` | The identifier of the resource that was not found. |
| `err` | `error` | The underlying wrapped error. |

### ErrOutOfBounds
Represents a request that is outside acceptable bounds (e.g., pagination limits).

| Field | Type | Description |
| :--- | :--- | :--- |
| `value` | `int` | The invalid value provided. |

### ErrNotImplemented
Represents a feature or operation that is not implemented.

| Field | Type | Description |
| :--- | :--- | :--- |
| `detail` | `string` | A message describing what is not implemented. |

### ErrUniqueConstraint
Represents a violation of a unique database constraint.

| Field | Type | Description |
| :--- | :--- | :--- |
| `Columns` | `[]string` | A list of columns that violated the unique constraint. |

---

## Code Generation Metadata

**File:** `server/channels/store/layer_generators/main.go`

The module uses code generation to build the Retry and Timer layers. The following internal data structures are used to parse the store interface metadata via Abstract Syntax Tree (AST):

### storeMetadata
The root structure representing the entire store's metadata for generation.

### subStore
Represents a sub-store identified by the suffix 'Store' in interface type names.

### methodData
Holds method signature details extracted from the store interfaces.

### methodParam
Holds parameter details (name and type) for specific methods.

---

## Context Management Types

**File:** `server/channels/store/context.go`

These types are used to manage database routing preferences (Master vs. Read-Replica) within the request context.

| Type | Description |
| :--- | :--- |
| `storeContextKey` | A custom type used as the key for storing values in the context to avoid collisions. |
| `contextValue` | A custom type for the specific values stored in the context, specifically the 'useMaster' flag. |

---

## Persistence Architecture & Interfaces

### Primary Interfaces
**File:** `server/channels/store/store.go`

The module aggregates functionality through a main `Store` interface, which composes numerous sub-store interfaces. These interfaces define the contracts for CRUD operations but do not define the data fields themselves.

*   **`Store`**: The main aggregation interface providing access to all specific store interfaces and system-level utilities.
*   **`RetentionPolicyStore`**: Operations for managing data retention policies, associating them with teams/channels, and retrieving deletion IDs.
*   **`TeamStore`**: Operations for managing teams, members, and associated metadata (search, analytics).
*   **`ChannelStore`**: Operations for managing channels, including creation, updates, deletion, and sidebar categorization.

### Timer Layer Wrappers
**File:** `server/channels/store/timerlayer/timerlayer.go`

This file (auto-generated) provides structural wrappers for all store interfaces to facilitate cross-cutting concerns like metrics.

*   **`TimerLayer`**: The root struct that aggregates all store interfaces and holds a reference to the Metrics interface.
*   **`TimerLayer*Store`**: A series of wrapper structs (e.g., `TimerLayerChannelStore`, `TimerLayerUserStore`) that hold a reference to the root `TimerLayer` and implement specific store interfaces.

---

## Data Validation & Constraints

*   **Validation Rules:** Not determined from available code. (The provided files define error types for validation failures like `ErrInvalidInput`, but the specific validation logic or schema constraints are not present in the analyzed files).
*   **Indexes:** Not determined from available code. (No migration files or index definitions were provided in the analysis data).
*   **Relationships:** Not determined from available code. (While interfaces imply relationships, no explicit entity relationships or foreign keys are defined in the provided Go interface definitions).

---

## Caching Strategies

Based on the architectural documentation in `server/channels/store/doc.go`:
*   **Strategy:** Local Caching.
*   **Implementation:** LRU (Least Recently Used) implementation is utilized within the layered architecture.

---

## Data Migration Patterns

Based on the architectural documentation in `server/channels/store/doc.go`:
*   **System:** A comprehensive migration system is implemented.
*   **Version Control:** The system includes version control mechanisms for managing database schema changes. (Specific migration files or SQL scripts were not included in the provided analysis data).


---

## Summary

# Data Models Documentation: `server/channels/store`
