# Interfaces: server/channels/store

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store`

---

# Interfaces Documentation: server/channels/store

This module serves as the primary Data Access Layer (DAL) for the Mattermost Channels subsystem. It defines the abstract contracts for data persistence and provides a multi-layered architecture for cross-cutting concerns such as timing, retries, and database routing.

## Core Persistence Interface

The module defines a unified `Store` interface in `store.go` that aggregates multiple domain-specific sub-store interfaces. This interface acts as the internal API for all business logic requiring data persistence.

### Primary Aggregation Interface: `Store`
The `Store` interface provides access to specialized stores including, but not limited to:
*   **TeamStore**: Operations for teams, members, and analytics.
*   **ChannelStore**: Management of channels, sidebars, and categories.
*   **UserStore**: User-related persistence.
*   **RetentionPolicyStore**: Management of data retention policies and associated IDs.
*   **Other Sub-stores**: AccessControlPolicy, Audit, Bot, Emoji, Post, Session, Thread, and Webhook stores (referenced in `timerlayer.go`).

### Data Exchange Format: `StoreResult`
Operations within the store frequently utilize the `StoreResult` struct for returning data:
*   **Data**: The payload of the operation (generic type).
*   **NErr**: An error field used specifically during `AppError` migrations to handle errors alongside data payloads.

## Integration Points & Protocols

### Database Routing Protocol (Master/Read-Replica)
The module implements a context-based protocol to control database routing, ensuring read-after-write consistency. This is managed through `context.go`:
*   **`WithMaster(context.Context)`**: (Deprecated) Attaches a flag to a standard Go context indicating the master database must be used.
*   **`RequestContextWithMaster(request.CTX)`**: Attaches the master database flag to a specialized request context.
*   **`HasMaster(context.Context)`**: A check used by the underlying SQL implementation to determine if a query should be routed to the master connection instead of a read replica.

### External Search Integrations
As evidenced in `doc.go`, the store layer integrates with external search engines:
*   **Elasticsearch**: Supported for indexed search operations.
*   **Bleve**: Supported as an alternative search engine implementation.

### Layered Decorator Pattern
The module employs a decorator pattern to wrap the base SQL implementation with additional functional layers. These layers are often auto-generated (see `layer_generators/main.go`):
*   **Timer Layer**: Instruments all store methods with timing and metrics collection (defined in `timerlayer/timerlayer.go`).
*   **Retry Layer**: Automatically handles retries for specific database failures, such as deadlocks.
*   **Local Cache Layer**: Provides LRU-based caching for frequently accessed data.

## Error Handling & Status Identifiers

The module uses a structured error system defined in `errors.go` to communicate specific failure states to the application layer.

### Custom Error Types
| Error Type | Metadata Included | Purpose |
| :--- | :--- | :--- |
| `ErrInvalidInput` | Entity, Field, Value | Validation failures for specific fields. |
| `ErrLimitExceeded` | What, Count | Resource quota or limit violations. |
| `ErrConflict` | Resource, Meta | State conflicts (e.g., version mismatches). |
| `ErrNotFound` | Resource, ID | Requested entity does not exist. |
| `ErrOutOfBounds` | Value | Invalid pagination or range parameters. |
| `ErrUniqueConstraint`| Columns | Database unique constraint violations. |
| `ErrNotImplemented` | Detail | Features not yet available in the current implementation. |

### Error Constants
Standardized error strings are defined in `constants.go` for consistent identification:
*   `ChannelExistsError`: Specific identifier for duplicate channel creation attempts.

## Internal API Versioning
According to `doc.go`, the module includes a comprehensive **migration system with version control**. This system manages the evolution of the database schema and ensures that data structures remain compatible with the code's expected interfaces across updates.

## Generation & Mocking
*   **Mockery**: Mock implementations for all interfaces matching `.*Store` are automatically generated and stored in `storetest/mocks` to support unit testing of components that depend on the store (configured in `.mockery.yaml`).
*   **AST Parsing**: The module uses Go's Abstract Syntax Tree (AST) to parse `store.go` and generate boilerplate wrapper code for the Timer and Retry layers.


---

## Summary

# Interfaces Documentation: server/channels/store
