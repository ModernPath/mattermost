# Interfaces: server/channels/store/storetest/mocks

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/store/storetest/mocks`

---

# Interfaces Documentation: `server/channels/store/storetest/mocks`

## Overview

The module `server/channels/store/storetest/mocks` provides a comprehensive suite of **mock implementations** for the Data Access Layer (DAL) interfaces within the Mattermost server. These mocks are auto-generated using the `mockery` tool and utilize the `testify/mock` framework.

The primary purpose of this module is to serve as **Test Doubles** for unit testing. It allows developers to simulate database interactions (CRUD operations, analytics, searching, etc.) without requiring a live database connection. The mocks implement the same interfaces as the concrete store layer, enabling the injection of fake behavior and return values into the system under test.

**Note:** This module defines **internal Go interfaces** for testing integration. It does not expose REST/GraphQL endpoints, WebSocket protocols, or external HTTP APIs.

## Mock Interfaces

The module contains mock implementations for a wide variety of store interfaces. The following key mock structures are explicitly defined in the provided file analysis data:

### Core Entity Stores
*   **`UserStore`**: Mocks user persistence, analytics (active counts, guest counts), and search operations.
*   **`PostStore`**: Mocks post retrieval, deletion, analytics (post counts by day/team), and edit history tracking.
*   **`ChannelMemberHistoryStore`**: Mocks tracking of user join/leave events, channel activity during time ranges, and retention policy cleanup.
*   **`TeamStore`**: Mocks team data retrieval, analytics (team counts), and member management.
*   **`BotStore`**: Mocks bot creation, retrieval, and updates.

### Configuration & Security Stores
*   **`SystemStore`**: Mocks system configuration properties and settings.
*   **`SchemeStore`**: Mocks permission scheme management, including scope filtering and permission checks.
*   **`OAuthStore`**: Mocks OAuth2 app management, access tokens, and authorization data.
*   **`OutgoingOAuthConnectionStore`**: Mocks outgoing OAuth connection CRUD operations.
*   **`TokenStore`**: Mocks token lifecycle management (cleanup, consumption, retrieval).
*   **`AuditStore`**: Mocks audit log retrieval, saving, and permanent deletion.
*   **`AccessControlPolicyStore`**: Mocks access control policy management and active status settings.

### Feature-Specific Stores
*   **`ThreadStore`**: Mocks thread data, membership management, and unread reply counts.
*   **`FileInfoStore`**: Mocks file metadata handling, attachment to posts, and storage usage calculations.
*   **`WebhookStore`**: Mocks incoming and outgoing webhook management and analytics.
*   **`CommandStore`**: Mocks custom slash command persistence and retrieval.
*   **`EmojiStore`**: Mocks emoji CRUD operations and search functionality.
*   **`LinkMetadataStore`**: Mocks the storage and retrieval of URL metadata.
*   **`TermsOfServiceStore`** & **`UserTermsOfServiceStore`**: Mocks Terms of Service records and user acceptance tracking.
*   **`ChannelBookmarkStore`**: Mocks channel bookmark management, including file attachments and sorting.
*   **`PostPriorityStore`**: Mocks priority settings for posts.
*   **`PostPersistentNotificationStore`**: Mocks persistent notification tracking and cleanup.
*   **`ReadReceiptsStore`**: Mocks read receipt tracking for posts.
*   **`RecapStore`**: Mocks recap data management and channel associations.

### Infrastructure & Cluster Stores
*   **`ClusterDiscoveryStore`**: Mocks cluster node discovery and ping tracking.
*   **`RemoteClusterStore`**: Mocks remote cluster data synchronization and topic management.
*   **`JobStore`**: Mocks background job scheduling, status updates, and cleanup.

### Other Stores
*   **`AttributesStore`**: Mocks user and channel attribute management and refreshing.
*   **`PropertyFieldStore`** & **`PropertyValueStore`**: Mocks dynamic property/field storage and searching.
*   **`UserAccessTokenStore`**: Mocks personal access token management.
*   **`DesktopTokensStore`**: Mocks desktop token persistence.
*   **`UploadSessionStore`**: Mocks file upload session tracking.
*   **`TemporaryPostStore`**: Mocks temporary post storage and expiration.
*   **`ContentFlaggingStore`**: Mocks content flagging reviewer settings.
*   **`ProductNoticesStore`**: Mocks product notice viewing and state tracking.
*   **`CommandWebhookStore`**: Mocks command webhook persistence and usage limits.

*(Note: Analysis data for `SharedChannelStore`, `GroupStore`, `ComplianceStore`, `PostAcknowledgementStore`, and `LicenseStore` was truncated, but their presence is confirmed.)*

## Integration & Protocol

### Initialization Protocol
All mock stores follow a consistent initialization pattern:
*   **Constructor**: Each mock provides a public constructor function, typically named `New[StoreName]` (e.g., `NewUserStore`, `NewPostStore`).
*   **Testing Registration**: These constructors initialize the mock struct, register it with the testing framework (usually `testing.T`), and set up cleanup assertions to ensure all expectations were met after the test execution.

### Method Invocation Protocol
*   **Expectation Setting**: Tests configure the mock to expect specific method calls with specific arguments.
*   **Return Values**: The mocks return values based on the configuration provided during the test setup.
*   **Side Effects**: While the mocks themselves do not perform real database side effects, they simulate state changes (e.g., `Delete`, `Save`) by returning the expected success/error signatures.

### Error Handling Protocol
*   **Standard Go Idioms**: All mock methods adhere to standard Go error handling patterns, returning an `error` type as the last return value.
*   **Simulation**: The mocks rely on the `testify/mock` framework's mechanism to return configured errors. This allows tests to simulate both successful operations and failure scenarios (e.g., database connection errors, constraint violations) to verify error handling logic in the system under test.

### Context Propagation
Many mock methods (e.g., in `AttributesStore`, `FileInfoStore`, `PostStore`) accept a `request.CTX` or `context.Context` as the first argument. This ensures that the mock interfaces support request-scoped data propagation (such as request IDs or tracing) consistent with the actual store implementations.

## Dependencies

The interfaces in this module rely on the following dependencies:

### External Dependencies
*   **`github.com/stretchr/testify/mock`**: The core framework providing the `Mock` struct and assertion capabilities used by all generated mocks.

### Internal Dependencies
*   **`github.com/mattermost/mattermost/server/public/model`**: Provides the domain model structs (e.g., `model.User`, `model.Post`, `model.Team`) used as inputs and outputs for the mock methods.
*   **`github.com/mattermost/mattermost/server/public/shared/request`**: Provides the `request.CTX` context wrapper used in method signatures.
*   **`github.com/mattermost/mattermost/server/v8/channels/store`**: Referenced for specific store interfaces or types in some mocks (e.g., `UserStore`).

## Common Operations

Based on the analysis of the key functions across the files, the mock interfaces expose the following categories of operations:

1.  **CRUD Operations**:
    *   `Get`, `GetById`, `GetBy[Field]`: Retrieval of single or multiple entities.
    *   `Save`, `Update`: Creation and modification of entities.
    *   `Delete`, `PermanentDelete`: Removal of entities (soft or hard delete).

2.  **Analytics & Reporting**:
    *   Methods prefixed with `Analytics` (e.g., `AnalyticsActiveCount`, `AnalyticsPostCount`) are prevalent in stores like `UserStore`, `TeamStore`, `PostStore`, and `WebhookStore`.

3.  **Search & Pagination**:
    *   `Search`, `GetList`, `GetAllPage`: Methods for querying data with filters and pagination limits.

4.  **Caching & Invalidation**:
    *   `ClearCaches`: Methods to simulate cache invalidation (found in `FileInfoStore`, `PostStore`, `TeamStore`).
    *   `Invalidate...`: Specific invalidation methods (e.g., `InvalidateTemporaryPost`).

5.  **Cleanup & Maintenance**:
    *   `Cleanup`, `DeleteOrphanedRows`, `DeleteExpired`: Methods for simulating maintenance tasks.


---

## Summary

# Interfaces Documentation: `server/channels/store/storetest/mocks`
