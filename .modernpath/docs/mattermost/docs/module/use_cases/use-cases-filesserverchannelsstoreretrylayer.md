# Use Cases: server/channels/store/retrylayer

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/store/retrylayer`

---

# Use Cases Documentation: RetryLayer Module

## Module Overview
The `retrylayer` module provides a middleware layer for the Data Access Layer, designed to enhance the reliability of database interactions. It acts as a transparent proxy that wraps the core `store.Store` interface and its sub-stores (such as Bot, Channel, and Post stores). Its primary function is to intercept database operations and automatically manage retries when specific transient failures occur, specifically handling PostgreSQL serialization and deadlock errors.

## User Roles and Personas
**Status:** Not explicitly defined in code.
*Note: This module is a backend library component. It does not define end-user roles (e.g., "Administrator" or "User") or UI-specific permissions. The "actor" in this context is the application layer or service layer invoking the data store.*

## Key User Workflows & System Workflows

The following workflows describe how the system interacts with the `RetryLayer` to maintain data consistency during database operations.

### 1. Accessing Wrapped Data Stores
**Workflow Description:**
The application layer retrieves interfaces for specific data domains (Bots, Channels, Posts) through the RetryLayer rather than accessing the underlying store directly.

**Steps:**
1.  The system initializes the `RetryLayer`, which embeds the underlying store implementations.
2.  The system calls accessor methods on the `RetryLayer` to retrieve specific store interfaces.
    *   **Bot Access:** Invokes `RetryLayer.Bot()` to obtain a `store.BotStore` (wrapped as `RetryLayerBotStore`).
    *   **Channel Access:** Invokes `RetryLayer.Channel()` to obtain a `store.ChannelStore` (wrapped as `RetryLayerChannelStore`).
    *   **Post Access:** Invokes `RetryLayer.Post()` to obtain a `store.PostStore` (wrapped as `RetryLayerPostStore`).
3.  Operations performed on these returned interfaces are automatically subject to the retry logic defined in the middleware.

### 2. Handling Transient Database Failures (Retry Workflow)
**Workflow Description:**
When a database operation fails due to high contention or transient locking issues, the layer automatically retries the operation to ensure success without requiring the caller to handle the logic.

**Steps:**
1.  The system executes an operation (e.g., saving a post) via a wrapped store interface.
2.  The operation fails, returning a PostgreSQL error.
3.  The `RetryLayer` inspects the error code:
    *   **If the error is a Serialization Failure (Code 40001):** The system considers this a transient conflict.
    *   **If the error is a Deadlock (Code 40P01):** The system considers this a transient conflict.
4.  The system automatically re-executes the operation.
5.  This process repeats up to a maximum of **3 times** (as evidenced by test assertions).
6.  If the operation succeeds within the retry limit, the result is returned to the caller.
7.  If all retries are exhausted, the final error is returned to the caller.

### 3. Handling Non-Retryable Errors (Pass-Through Workflow)
**Workflow Description:**
The system identifies errors that are not transient and ensures they are not retried, preventing unnecessary system load and failing fast.

**Steps:**
1.  The system executes an operation via a wrapped store interface.
2.  The operation fails.
3.  The `RetryLayer` inspects the error:
    *   **If the error is a "Regular Error":** (Not a specific PostgreSQL transient error).
    *   **If the error is a Non-Transient PostgreSQL Error:** (e.g., constraint violation, connection failure not matching 40001/40P01).
4.  The system returns the error immediately to the caller without retrying.

## Business Process Flows

### Process: Automatic Retry on Contention
*   **Trigger:** A database operation fails with PostgreSQL error code `40001` (serialization_failure) or `40P01` (deadlock_detected).
*   **Pre-condition:** The operation is invoked through a `RetryLayer` wrapped interface (Bot, Channel, or Post).
*   **Flow:**
    1.  Detect specific PostgreSQL error codes.
    2.  Increment retry counter.
    3.  Re-invoke the underlying store method.
    4.  Repeat until success or retry count > 3.
*   **Post-condition:** Either the data is successfully committed, or an error is propagated to the application layer.

### Process: Immediate Failure on Permanent Errors
*   **Trigger:** A database operation fails with an error that is not `40001` or `40P01`.
*   **Flow:**
    1.  Detect error type.
    2.  Bypass retry logic.
    3.  Propagate error immediately.
*   **Post-condition:** The application layer receives the error immediately for handling (e.g., logging, user notification).

## Feature Descriptions

### Transparent Retry Middleware
*   **Description:** Provides a mechanism to wrap standard store interfaces (`BotStore`, `ChannelStore`, `PostStore`) with retry capabilities.
*   **Implementation:** Uses the Decorator Pattern. The `RetryLayer` struct holds references to all sub-stores. Accessor methods (e.g., `RetryLayer.Channel()`) return wrapper structs (e.g., `RetryLayerChannelStore`) that embed the retry logic.
*   **Benefit:** Allows the application to handle database contention automatically without modifying business logic.

### PostgreSQL-Specific Error Handling
*   **Description:** The module is specifically tuned to handle PostgreSQL database errors.
*   **Implementation:** It utilizes the `github.com/lib/pq` library to identify specific error states (serialization failures and deadlocks) that are safe to retry.

## Edge Cases and Error Handling

The module implements specific logic to distinguish between retryable and non-retryable error scenarios:

| Scenario | Error Type | System Behavior |
| :--- | :--- | :--- |
| **Transient Contention** | PostgreSQL Serialization Failure (Code `40001`) | **Retry:** Operation is retried automatically (up to 3 times). |
| **Transient Locking** | PostgreSQL Deadlock (Code `40P01`) | **Retry:** Operation is retried automatically (up to 3 times). |
| **Standard Failure** | Regular / Generic Errors | **No Retry:** Error is returned immediately. |
| **Permanent DB Error** | Non-transient PostgreSQL Errors | **No Retry:** Error is returned immediately. |

## Common Usage Patterns

*   **Code Generation Integration:** The module is marked as generated code ("DO NOT EDIT"), indicating that the wrapper structs (`RetryLayerBotStore`, etc.) and their methods are likely auto-generated to match the underlying store interface signatures exactly.
*   **Dependency Injection:** The `RetryLayer` is initialized with the concrete implementations of the stores it wraps, allowing it to act as an intermediary in the dependency graph.
*   **Mocking for Testing:** The associated test file (`retrylayer_test.go`) demonstrates a pattern of mocking the underlying `store.Store` to simulate database failures, allowing for unit testing of the retry logic in isolation.


---

## Summary

# Use Cases Documentation: RetryLayer Module
