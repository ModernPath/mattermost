# Interfaces: server/channels/store/retrylayer

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/retrylayer`

---

# Interfaces Documentation: `server/channels/store/retrylayer`

## Overview
The `retrylayer` module provides a middleware interface within the Data Access Layer, designed to wrap the core `store.Store` interface and its associated sub-stores. It acts as a generated proxy (indicated by "DO NOT EDIT" comments in the code) to intercept database operations and apply transparent retry logic.

This module does not expose HTTP, REST, or GraphQL endpoints. Instead, it defines a Go-level interface for internal system integration, sitting between the application logic and the underlying database store to handle transient failures.

## Key Interfaces & Methods

The module exposes the `RetryLayer` struct, which serves as the primary integration point for accessing data storage with retry capabilities.

### `RetryLayer`
*   **Type:** `struct`
*   **Description:** The main middleware wrapper that contains fields for every store interface in the system (e.g., `AccessControlPolicyStore`, `BotStore`). It embeds the retry logic by delegating calls to specific wrapper structs.

#### Public Accessor Methods
The `RetryLayer` exposes the following methods to retrieve wrapped store interfaces:

*   **`RetryLayer.Bot()`**
    *   **Returns:** `store.BotStore`
    *   **Purpose:** Returns the `BotStore` interface wrapped with retry logic.
*   **`RetryLayer.Channel()`**
    *   **Returns:** `store.ChannelStore`
    *   **Purpose:** Returns the `ChannelStore` interface wrapped with retry logic.
*   **`RetryLayer.Post()`**
    *   **Returns:** `store.PostStore`
    *   **Purpose:** Returns the `PostStore` interface wrapped with retry logic.

### Wrapper Structs
The module utilizes internal wrapper structs to implement the retry pattern for specific store types. These are not typically accessed directly but are part of the interface implementation:
*   **`RetryLayerBotStore`**: Wraps `BotStore`, includes a reference to the root `RetryLayer`.
*   **`RetryLayerChannelStore`**: Wraps `ChannelStore`.
*   **`RetryLayerPostStore`**: Wraps `PostStore`.

## Integration Points

### Database Integration (PostgreSQL)
*   **Protocol:** PostgreSQL Database Connectivity
*   **Library:** `github.com/lib/pq`
*   **Behavior:** The module integrates directly with PostgreSQL to handle specific database error states. It inspects errors returned by the database driver to determine if an operation should be retried.

### Internal Store Integration
*   **Component:** `github.com/mattermost/mattermost/server/v8/channels/store`
*   **Description:** The module wraps the standard `store.Store` interface and all its sub-stores. It acts as a drop-in replacement for the standard store, requiring no changes to the calling code other than initialization.

## Error Handling & Retry Protocol

The module implements a specific retry protocol for handling transient database faults. This behavior is validated in `retrylayer_test.go`.

### Retry Conditions
The module will automatically retry an operation if the database returns a specific transient PostgreSQL error code:
*   **Serialization Failure:** Error code `40001`
*   **Deadlock:** Error code `40P01`

### Retry Limits
*   **Max Retries:** Operations are retried up to **3 times** when the above conditions are met.

### Non-Retryable Conditions
The module explicitly passes through errors without retrying in the following scenarios:
*   **Regular Errors:** Standard errors not related to transient database states.
*   **Non-Transient PostgreSQL Errors:** Database errors that are not serialization failures or deadlocks.

## Dependencies

### External Libraries
*   `github.com/lib/pq`: Used for PostgreSQL driver integration and error code identification.
*   `github.com/pkg/errors`: Used for error handling and wrapping.

### Internal Modules
*   `github.com/mattermost/mattermost/server/public/model`: Core data models.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Request context sharing.
*   `github.com/mattermost/mattermost/server/v8/channels/store`: The underlying store interfaces being wrapped.

### Runtime
*   `context`: Used for managing operation lifecycles and cancellations.
*   `time`: Used for timing and delays associated with retry logic (implied by retry functionality).


---

## Summary

# Interfaces Documentation: `server/channels/store/retrylayer`
