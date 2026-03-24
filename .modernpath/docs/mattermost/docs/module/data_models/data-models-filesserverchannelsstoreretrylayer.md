# Data Models: server/channels/store/retrylayer

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/store/retrylayer`

---

# Data Models Documentation: `server/channels/store/retrylayer`

## Overview
The `retrylayer` module serves as a middleware component within the Data Access Layer. It does not define database schemas or entity models directly (e.g., User, Post, Channel). Instead, it defines **wrapper data structures** that encapsulate the core store interfaces to provide transparent retry mechanisms for database operations.

The module acts as a generated proxy (Decorator Pattern) that intercepts calls to the underlying stores to handle transient database faults, specifically focusing on PostgreSQL error handling.

## Data Structures

The module defines the following primary data structures. These are wrapper structs designed to embed retry logic around the actual data store implementations.

### `RetryLayer`
*   **Type:** `struct`
*   **Description:** The root middleware struct that acts as a proxy for the entire data store.
*   **Attributes:** Contains fields for every store interface in the system (e.g., `AccessControlPolicyStore`, `BotStore`).
*   **Role:** Serves as the entry point that delegates calls to specific sub-stores while managing retry behavior.

### `RetryLayerBotStore`
*   **Type:** `struct`
*   **Description:** Wrapper struct specifically for the `BotStore`.
*   **Composition:** Includes a reference to the root `RetryLayer`.

### `RetryLayerChannelStore`
*   **Type:** `struct`
*   **Description:** Wrapper struct specifically for the `ChannelStore`.

### `RetryLayerPostStore`
*   **Type:** `struct`
*   **Description:** Wrapper struct specifically for the `PostStore`.

*Note: While the analysis indicates these specific wrapper structs, the file `retrylayer.go` is truncated. It implies that similar wrapper structures exist for other store interfaces defined in the system (e.g., `AccessControlPolicyStore`), though only the above are explicitly named in the analysis data.*

## Persistence & Database Interaction

This module does not contain SQL schemas, migration files, or table definitions. It relies on the underlying `store.Store` implementation for persistence. However, it defines specific behaviors regarding how data persistence errors are handled.

### Database Error Handling Logic
Based on the business rules identified in the test suite (`retrylayer_test.go`), the module implements specific logic for handling PostgreSQL errors during persistence operations:

*   **Retryable Errors:** Operations are retried up to **3 times** if the database returns specific transient PostgreSQL error codes:
    *   **Code 40001:** Serialization failure.
    *   **Code 40P01:** Deadlock.
*   **Non-Retryable Errors:** Operations are **not** retried for:
    *   Regular errors (non-PostgreSQL specific).
    *   PostgreSQL errors that are not classified as repeatable/transient.

### Dependencies
The module interacts with data persistence layers through the following dependencies:

*   **External Libraries:**
    *   `github.com/lib/pq`: Used for PostgreSQL specific error detection.
    *   `github.com/pkg/errors`: Used for error handling and wrapping.
*   **Internal Modules:**
    *   `github.com/mattermost/mattermost/server/v8/channels/store`: The core store interfaces being wrapped.
    *   `github.com/mattermost/mattermost/server/public/model`: Contains the data model entities used by the store.

## Schemas & Validation
*   **Database Schemas:** Not defined in this module.
*   **Entity Validation:** Not defined in this module (handled by the underlying store or model layer).
*   **Indexes:** Not defined in this module.

## Data Access Methods
The `RetryLayer` struct exposes methods to retrieve the wrapped store interfaces. These methods return the interface types, allowing the underlying retry logic to remain transparent to the caller.

*   **`RetryLayer.Bot()`**
    *   **Returns:** `store.BotStore`
*   **`RetryLayer.Channel()`**
    *   **Returns:** `store.ChannelStore`
*   **`RetryLayer.Post()`**
    *   **Returns:** `store.PostStore`


---

## Summary

# Data Models Documentation: `server/channels/store/retrylayer`
