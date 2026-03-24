# Code Structure: server/channels/api4

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/api4`

---

# Code Structure Documentation: `server/channels/api4`

## Overview
The `server/channels/api4` module serves as the **API v4 Controller Layer** for the Channels Core subsystem. It is implemented in Go and consists of 149 files totaling approximately 98,430 lines of code. The module is responsible for mapping HTTP requests to business logic operations, handling request validation, enforcing permissions, and managing responses.

The codebase is organized primarily by domain entity (e.g., `channel`, `user`, `post`, `team`), with distinct files for standard API endpoints, local/internal endpoints, integration tests, and utility helpers.

## Directory Structure & Organization
The module utilizes a flat directory structure within `server/channels/api4/`. File naming conventions indicate the specific role of each component:

*   **Domain Controllers:** `[entity].go` (e.g., `channel.go`, `user.go`, `post.go`). These files contain the primary HTTP handlers for CRUD operations and specific entity workflows.
*   **Local Controllers:** `[entity]_local.go` (e.g., `channel_local.go`, `team_local.go`, `config_local.go`). These handle internal or "local" API requests, often bypassing certain external-facing checks or handling specific internal state changes.
*   **Feature Controllers:** Files dedicated to specific features or cross-cutting concerns (e.g., `content_flagging.go`, `access_control.go`, `custom_profile_attributes.go`, `channel_bookmark.go`).
*   **Utilities:** `[entity]_utils.go` (e.g., `post_utils.go`). These contain helper functions, often for validation or permission checking, shared across handlers.
*   **Test Infrastructure:** `apitestlib.go` provides the foundational testing framework.
*   **Integration Tests:** `[entity]_test.go` files contain comprehensive test suites for their corresponding controllers.

## Key Components

### 1. API Controllers
The core of the module consists of controller files that define HTTP handlers.

*   **Channel Management (`channel.go`, `channel_local.go`)**
    *   **Key Functions:** `InitChannel`, `createChannel`, `updateChannel`, `localCreateChannel`, `localPatchChannel`.
    *   **Responsibility:** Handles channel lifecycle (creation, updates, deletion, restoration), membership management, and channel metadata.
*   **User Management (`user.go`)**
    *   **Key Functions:** `InitUser`, `loginSSOCodeExchange`.
    *   **Responsibility:** Manages user authentication, sessions, profile updates, and tokens.
*   **Post Management (`post.go`)**
    *   **Key Functions:** `InitPost`, `createPost`, `deletePost`, `updatePost`, `patchPost`, `getPostsForChannel`.
    *   **Responsibility:** Handles message creation, retrieval, editing, deletion, and metadata operations (flags, pins, reminders).
*   **Team Management (`team.go`, `team_local.go`)**
    *   **Key Functions:** `InitTeam`, `createTeam`, `getTeam`, `getTeamByName`.
    *   **Responsibility:** Manages team lifecycle, member invitations, and team statistics.
*   **File Management (`file.go`)**
    *   **Key Functions:** `InitFile`, `uploadFileStream`, `uploadFileSimple`, `uploadFileMultipart`.
    *   **Responsibility:** Handles file uploads (streaming and multipart), retrieval, and metadata extraction.
*   **Role & Permission Management (`role.go`, `scheme.go`)**
    *   **Key Functions:** `InitRole`, `patchRole`, `InitScheme`, `createScheme`.
    *   **Responsibility:** Manages system/custom roles and permission schemes.
*   **Bot Management (`bot.go`)**
    *   **Key Functions:** `InitBot`, `createBot`, `patchBot`, `assignBot`.
    *   **Responsibility:** Handles bot account lifecycle and ownership.
*   **Group Management (`group.go`)**
    *   **Key Functions:** `InitGroup`, `createGroup`, `linkGroupSyncable`.
    *   **Responsibility:** Manages user groups and their associations with teams/channels.
*   **Plugin Management (`plugin.go`)**
    *   **Key Functions:** `InitPlugin`, `uploadPlugin`, `enablePlugin`, `disablePlugin`.
    *   **Responsibility:** Manages plugin installation, activation, and removal.

### 2. Feature-Specific Controllers
*   **Content Flagging (`content_flagging.go`)**: Handles post moderation workflows.
    *   **Key Functions:** `InitContentFlagging`, `flagPost`, `getFlaggingConfiguration`.
    *   **Pattern:** Uses middleware wrappers like `requireContentFlaggingAvailable` to enforce licensing and configuration checks.
*   **Access Control (`access_control.go`)**: Manages Attribute-Based Access Control (ABAC) policies.
    *   **Key Functions:** `InitAccessControlPolicy`, `createAccessControlPolicy`, `checkExpression`.
*   **Custom Profile Attributes (`custom_profile_attributes.go`)**: Manages user profile fields.
    *   **Key Functions:** `InitCustomProfileAttributes`, `createCPAField`, `patchCPAValues`.
*   **Channel Bookmarks (`channel_bookmark.go`)**: Manages bookmarks within channels.
    *   **Key Functions:** `InitChannelBookmarks`, `createChannelBookmark`, `updateChannelBookmark`.

### 3. Utilities
*   **Post Utilities (`post_utils.go`)**: Provides guard clauses and validation logic for post operations.
    *   **Key Functions:** `userCreatePostPermissionCheckWithContext`, `postHardenedModeCheckWithContext`, `checkUploadFilePermissionForNewFiles`.
    *   **Responsibility:** Centralizes security checks (permissions, hardened mode, file upload rights) before post creation/update.

### 4. Test Infrastructure
*   **API Test Library (`apitestlib.go`)**
    *   **Key Class:** `TestHelper`.
    *   **Key Functions:** `setupTestHelper`, `getLicense`, `setupStores`.
    *   **Responsibility:** Bootstraps the test environment, including temporary workspaces, database configuration, server initialization, and client creation. It supports various configurations like enterprise features and Redis caching.

## Dependency Graph

The module follows a layered architecture where the API layer depends on the application logic layer, shared models, and standard libraries.

```mermaid
graph TD
    subgraph "API v4 Layer"
        A[api4/controllers]
        B[api4/utils]
        C[api4/tests]
    end

    subgraph "Application Layer"
        D[channels/app]
    end

    subgraph "Data Access Layer"
        E[channels/store]
    end

    subgraph "Shared Models & Utils"
        F[public/model]
        G[public/shared/mlog]
        H[public/shared/i18n]
    end

    subgraph "External/Runtime"
        I[net/http]
        J[encoding/json]
    end

    A --> D
    A --> F
    A --> G
    A --> I
    A --> J
    
    B --> D
    B --> F
    
    C --> D
    C --> F
    C --> A
```

### Internal Dependencies
Based on the import analysis, the module relies heavily on:
*   **`github.com/mattermost/mattermost/server/public/model`**: Used extensively for data structures (e.g., `model.AppError`, `model.Channel`, `model.Post`, `model.Role`).
*   **`github.com/mattermost/mattermost/server/v8/channels/app`**: The primary dependency for executing business logic (e.g., `app.CreateChannel`, `app.UpdatePost`).
*   **`github.com/mattermost/mattermost/server/public/shared/mlog`**: Used for logging errors and operational information.
*   **`github.com/mattermost/mattermost/server/v8/channels/store`**: Used for direct data access in some contexts and test setup.

### External/Runtime Dependencies
*   **`net/http`**: Standard library for HTTP request/response handling.
*   **`encoding/json`**: Standard library for JSON serialization and deserialization.
*   **`github.com/stretchr/testify`**: Used exclusively in test files (`_test.go`) for assertions and test suite management.

## Code Patterns & Architectural Decisions

### Handler Registration Pattern
Controllers utilize a public `Init` function to register routes with the API router.
*   **Example:** `InitChannel` in `channel.go` registers routes for creating, updating, and deleting channels.

### Contextual Error Handling
Error handling is managed using a custom `Context` struct (referenced in `team.go`, `post.go`) or direct manipulation of the request context.
*   **Pattern:** Functions often do not return errors but set them on the context (e.g., `c.Err = ...`) or use specific methods like `c.SetPermissionError()` or `c.SetInvalidParam()`.

### Middleware & Guard Clauses
Business logic is protected by guard functions that validate prerequisites before execution.
*   **License/Feature Gates:** Functions like `requireContentFlaggingAvailable` (in `content_flagging.go`) wrap handlers to ensure licenses and feature flags are active.
*   **Validation Utilities:** `post_utils.go` contains functions like `userCreatePostPermissionCheckWithContext` which act as pre-flight checks for post operations.

### Audit Logging
State-changing operations (create, update, delete) consistently integrate audit logging.
*   **Evidence:** `audit.go` references in summaries for `config.go`, `content_flagging.go`, and `channel.go` indicate that audit records are created and logged for significant events.

### Separation of Local vs. Global APIs
The module distinguishes between standard API endpoints and "local" endpoints.
*   **Pattern:** Files suffixed with `_local.go` (e.g., `channel_local.go`) define handlers for operations that are likely restricted to internal service-to-service communication or specific local contexts, often handling different permission sets or bypassing certain external validations.

### Test Isolation
Tests rely on a robust helper infrastructure to ensure isolation.
*   **Pattern:** `apitestlib.go` creates temporary workspaces and configures database stores (handling parallel vs. serial execution modes) to prevent test interference.

## Entry Points
The primary entry points for this module are the `Init` functions within each controller file. These are typically called during the server startup sequence to register the API v4 routes.
*   **Examples:** `InitConfig`, `InitChannel`, `InitUser`, `InitPost`, `InitTeam`, `InitBot`, `InitPlugin`.


---

## Summary

# Code Structure Documentation: `server/channels/api4`
