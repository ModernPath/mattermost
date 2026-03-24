# Data Models: server/channels/api4

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/api4`

---

# Data Models Documentation: `server/channels/api4`

## Overview
The module `server/channels/api4` functions as the **API Controller Layer** for the Channels Core subsystem. It is responsible for handling HTTP v4 requests, enforcing business rules, validating input data, and delegating persistence operations to the application layer (`app`) and data store layer (`store`).

**Key Characteristics:**
*   **No Direct Schema Definitions:** This module does not contain database migration files or direct SQL schema definitions. It relies on data models defined in the external package `github.com/mattermost/mattermost/server/public/model`.
*   **Validation Layer:** It acts as the primary gatekeeper for data validation, enforcing constraints such as field lengths, required permissions, and business logic integrity before data reaches the persistence layer.
*   **Transport Agnostic Structures:** It defines a limited set of local data structures (mostly anonymous structs or types) specifically for decoding HTTP requests or managing test environments.

---

## Local Data Structures

The following data structures are explicitly defined within the `api4` module files, primarily for request handling or testing purposes.

### `checkExpressionRequest`
*   **Location:** `server/channels/api4/access_control.go`
*   **Type:** Anonymous Struct
*   **Description:** Used to decode JSON requests for checking CEL (Common Expression Language) expressions.
*   **Scope:** Request validation for Access Control Policies.

### `filterType`
*   **Location:** `server/channels/api4/config.go`
*   **Type:** Type (String)
*   **Description:** A string type representing the type of configuration filter applied to requests. Valid values are `'write'` or `'read'`.
*   **Scope:** Configuration retrieval and updates.

### `TestHelper`
*   **Location:** `server/channels/api4/apitestlib.go`
*   **Type:** Struct
*   **Description:** Container for the test environment state.
*   **Attributes:**
    *   `App` instance
    *   `Server` instance
    *   HTTP `Clients`
    *   Pre-created entities (Users, Channels, etc.)
*   **Scope:** Integration testing infrastructure.

---

## Referenced Entity Models

This module interacts heavily with entities defined in `github.com/mattermost/mattermost/server/public/model`. Based on the analysis data, the following entities and their attributes are explicitly referenced or described.

### `model.Role`
*   **Source:** `server/channels/api4/role_test.go`
*   **Description:** Represents a user role with specific permissions within the system.
*   **Attributes:**
    *   `Name`: The unique identifier for the role.
    *   `DisplayName`: The human-readable name.
    *   `Description`: A text description of the role.
    *   `Permissions`: A list of permission strings granted to the role.
    *   `SchemeManaged`: Boolean flag indicating if the role is managed by a permission scheme.

### `model.RolePatch`
*   **Source:** `server/channels/api4/role_test.go`
*   **Description:** Represents a partial update to a role, primarily used to modify permissions.
*   **Attributes:**
    *   `Permissions`: The list of permissions to update.

### `model.Reaction`
*   **Source:** `server/channels/api4/reaction_test.go`
*   **Description:** Represents a user's reaction to a specific post.
*   **Attributes:**
    *   `UserId`: The ID of the user creating the reaction.
    *   `PostId`: The ID of the post being reacted to.
    *   `EmojiName`: The name of the emoji used for the reaction.

### `model.UploadSession`
*   **Source:** `server/channels/api4/import_test.go`
*   **Description:** Represents the metadata for a file upload session.
*   **Attributes:**
    *   `Filename`: The name of the file being uploaded.
    *   `Size`: The size of the file in bytes.
    *   `Type`: The MIME type or content type of the file.

### `model.Job`
*   **Source:** `server/channels/api4/import_test.go`
*   **Description:** Represents a background job task.
*   **Context:** Used for triggering and tracking asynchronous import processes.

### Other Referenced Entities
The following entities are utilized by the module, but their specific attributes were not explicitly detailed in the provided file analysis data:
*   `model.Channel`
*   `model.Post`
*   `model.User`
*   `model.Team`
*   `model.Bot`
*   `model.Group`
*   `model.FileInfo`
*   `model.FileUploadResponse`
*   `model.OAuthApp`
*   `model.RemoteCluster`
*   `model.License`
*   `model.ContentFlaggingReportingConfig`

---

## Data Validation Rules

The module enforces strict validation rules on data before it is persisted. The following constraints are explicitly implemented in the handlers:

### Role Validation
*   **Batch Size Limits:** Requests to fetch roles by name must not exceed 100 names per request.
*   **Permission Constraints:** Specific permissions (e.g., `sysconsole_write_user_management_system_roles`, `manage_roles`) cannot be added or removed via the patch API on licensed instances.
*   **System Role Protection:** Patching the `system_admin` role or other protected system roles requires the `manage_system` permission.

### Reaction Validation
*   **Emoji Length:** Emoji names must be between 1 and 64 characters.
*   **Duplicate Prevention:** Duplicate reactions (same user, post, and emoji) are ignored.
*   **Archived Channels:** Reactions cannot be added to posts in archived channels.

### Group Validation
*   **Reserved Names:** Group names cannot be reserved words: 'all', 'here', or channel mention properties.
*   **Uniqueness:** Group names must be unique among referenceable groups and must not conflict with existing usernames.
*   **Reference Requirement:** Custom groups must have `AllowReference` set to `true`.

### Post Validation
*   **Root ID Integrity:** A post's `RootId` must point to a valid root post, not another child post.
*   **Hardened Mode:** Posts must comply with hardened mode restrictions (e.g., specific reserved properties like `from_webhook` cannot be set by the client).
*   **System Types:** System post types (e.g., `PostTypeSystemGeneric`) cannot be created via the standard API.

### Channel Validation
*   **Default Channel:** The default channel cannot be converted to a private channel.
*   **Name Uniqueness:** Creating a channel with a name that already exists in the team is forbidden.
*   **Banner Info:** `BannerInfo` cannot be enabled without text and background color configuration.

### Configuration Validation
*   **Password Length:** The minimum password length must be at least 4 characters.
*   **Immutable Fields:** Fields like `PluginSettings.EnableUploads` and `PluginSettings.SignaturePublicKeyFiles` cannot be modified by System Admins (only Local mode clients).

---

## Persistence Strategy

The `api4` module **does not** implement direct database persistence logic. Instead, it follows a layered architecture:

1.  **API Layer (`api4`):** Handles HTTP request/response, input validation, and permission checking.
2.  **Application Layer (`app`):** Contains the business logic and orchestrates operations.
3.  **Store Layer (`store`):** Handles the actual database interactions (SQL).

**Evidence from Dependencies:**
*   Files import `github.com/mattermost/mattermost/server/v8/channels/app` to execute logic (e.g., `app.CreatePost`, `app.UpdateChannel`).
*   Files import `github.com/mattermost/mattermost/server/v8/channels/store` for data retrieval contexts.
*   Database schemas and migrations are **not present** in this module's file list.

### Caching
*   Caching strategies are not explicitly defined within the `api4` module files provided. Caching is likely handled at the `store` or `app` layer, which are external dependencies to this module.

---

## Entity Relationships (Explicitly Coded)

Based on the business rules and handler logic described in the analysis:

```mermaid
erDiagram
    USER ||--o{ REACTION : creates
    POST ||--o{ REACTION : receives
    USER ||--o{ POST : creates
    CHANNEL ||--o{ POST : contains
    CHANNEL ||--o{ USER : members
    TEAM ||--o{ CHANNEL : contains
    USER ||--o{ ROLE : assigned
    GROUP ||--o{ USER : members
    GROUP ||--o{ CHANNEL : linked_to
    GROUP ||--o{ TEAM : linked_to
```

**Relationship Logic:**
*   **Post-Channel:** A post must belong to a valid channel. Operations like `moveThread` transfer this relationship.
*   **Post-User:** A post is created by a user. `Burn-on-read` logic specifically handles the relationship between the author and the revealed content.
*   **User-Group:** Users can be members of groups. Groups can be linked to Channels or Teams to manage membership (Group-Constrained Channels).
*   **Role-Permission:** Roles contain a list of permissions. Patching a role updates these permissions, subject to licensing constraints.


---

## Summary

# Data Models Documentation: `server/channels/api4`
