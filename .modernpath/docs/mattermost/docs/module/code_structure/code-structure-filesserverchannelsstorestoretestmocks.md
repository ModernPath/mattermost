# Code Structure: server/channels/store/storetest/mocks

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/store/storetest/mocks`

---

# Code Structure Documentation: `server/channels/store/storetest/mocks`

## Overview
The `server/channels/store/storetest/mocks` module is a collection of auto-generated test doubles for the Mattermost Data Access Layer (DAL). It provides mock implementations of various "Store" interfaces, allowing developers to unit test service-layer logic in isolation without requiring a live database connection.

The module is characterized by high importance (80.0) and serves as a critical component of the testing infrastructure for the `channels` subsystem.

## Directory Organization and Naming
The module follows a flat directory structure where each file corresponds to a specific store interface defined within the Mattermost server.

### Naming Conventions
- **Files**: Named exactly after the interface they mock (e.g., `UserStore.go`, `PostStore.go`, `AuditStore.go`).
- **Structs**: Each file defines a struct with the same name as the interface, embedding `mock.Mock` from the `testify` framework.
- **Constructors**: Each mock includes an exported constructor function following the pattern `New[StoreName](t testing.TB)` (e.g., `NewUserStore`).

## Key Components and Responsibilities

The mocks are organized by the functional areas of the Data Access Layer they simulate:

### 1. Identity and Access Management
- **`UserStore.go`**: Mocks user lifecycle operations, analytics (active/guest counts), and search/autocomplete.
- **`UserAccessTokenStore.go`**: Simulates CRUD operations for personal access tokens.
- **`OAuthStore.go`**: Mocks persistence for OAuth2 apps, access data, and auth codes.
- **`UserTermsOfServiceStore.go`**: Handles simulated acceptance records for TOS.

### 2. Messaging and Content
- **`PostStore.go`**: A large mock (1480+ LOC) covering post retrieval, analytics, flagging, and thread-related metadata.
- **`ThreadStore.go`**: Mocks threaded conversation logic, including memberships and unread reply counts.
- **`ReadReceiptsStore.go`**: Simulates tracking of read status for posts.
- **`PostPriorityStore.go`** & **`PostAcknowledgementStore.go`**: Handle specialized post metadata.

### 3. Channel Management
- **`ChannelBookmarkStore.go`**: Mocks management of channel-specific bookmarks and associated files.
- **`ChannelMemberHistoryStore.go`**: Simulates tracking of join/leave events and retention policies.
- **`SharedChannelStore.go`**: Mocks operations for cross-server shared channels.

### 4. System and Administrative
- **`SystemStore.go`**: Mocks global configuration and system property persistence.
- **`AuditStore.go`**: Simulates compliance logging and audit record retrieval.
- **`JobStore.go`**: Mocks background job lifecycle management (creation, status updates, cleanup).
- **`LicenseStore.go`** & **`ComplianceStore.go`**: Handle enterprise-level data simulation.

### 5. File and Metadata Handling
- **`FileInfoStore.go`**: Mocks file metadata operations, storage usage calculations, and post attachments.
- **`UploadSessionStore.go`**: Simulates multi-part upload session tracking.
- **`EmojiStore.go`**: Mocks custom emoji CRUD and search operations.
- **`LinkMetadataStore.go`**: Simulates URL preview/metadata caching.

### 6. Integration and Extensibility
- **`CommandStore.go`** & **`CommandWebhookStore.go`**: Mock slash command persistence and execution tracking.
- **`WebhookStore.go`**: Simulates incoming and outgoing webhook management.
- **`BotStore.go`**: Mocks bot user account management.

## Architectural Patterns

### Mock Object Pattern
Every file in this module utilizes the **Mock Object** pattern via the `github.com/stretchr/testify/mock` library.
- **State**: The mock structs embed `mock.Mock` to record method calls and arguments.
- **Behavior**: Methods use `m.Called(args...)` to retrieve pre-configured return values.
- **Assertions**: The constructors register cleanup functions that automatically verify that all expected calls were made after a test completes.

### Factory Pattern
Each mock provides a factory function (e.g., `NewAuditStore`) that:
1. Initializes the mock struct.
2. Registers the mock with the `testing.TB` interface.
3. Sets up automatic assertion verification.

```go
// Example pattern visible in NewAuditStore
func NewAuditStore(t interface {
	mock.TestingT
	Cleanup(func())
}) *AuditStore {
	mock := &AuditStore{}
	mock.Mock.Test(t)
	t.Cleanup(func() { mock.AssertExpectations(t) })
	return mock
}
```

## Dependencies

### External Dependencies
- **`github.com/stretchr/testify/mock`**: The primary framework used for all mock implementations.
- **`testing`**: Standard Go library for test context and cleanup hooks.

### Internal Dependencies
- **`github.com/mattermost/mattermost/server/public/model`**: Used for data structures (e.g., `model.Post`, `model.User`).
- **`github.com/mattermost/mattermost/server/public/shared/request`**: Used for passing request context (`request.CTX`) into store methods.
- **`github.com/mattermost/mattermost/server/v8/channels/store`**: The source interfaces that these files implement.

## Code Generation
The module is explicitly marked as auto-generated in file headers. The analysis indicates the use of the **mockery** tool (specifically version `v2.53.4` in several files). Manual edits are discouraged as they would be overwritten during the build process.

## Layering
Within the technical architecture, this module resides in the **Data Access Layer (Test Utilities)**. It acts as a bridge between the Service Layer and the Database during testing, implementing the same interfaces as the SQL-based store implementations but without the side effects of actual I/O.


---

## Summary

# Code Structure Documentation: `server/channels/store/storetest/mocks`
