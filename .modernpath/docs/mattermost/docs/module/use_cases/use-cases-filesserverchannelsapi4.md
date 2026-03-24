# Use Cases: server/channels/api4

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/api4`

---

# Use Cases Documentation: `server/channels/api4`

## 1. Overview

The `server/channels/api4` module provides the core API v4 interface for the Channels subsystem. It exposes HTTP endpoints that enable users and administrators to interact with the system's business logic. This module handles workflows related to system configuration, team and channel management, user and access control, messaging (posts and files), and compliance features.

**Note:** This documentation is based strictly on the analyzed code files. Some files in the module had their analysis data omitted (e.g., `webhook.go`, `oauth.go`, `remote_cluster.go`); use cases for those specific files are not detailed here unless evidenced by available test files or other analyzed components.

## 2. User Roles and Personas

The following roles are explicitly defined or inferred based on permission checks (`Permission...`) and business rules present in the code:

*   **System Administrator:** Users with `PermissionManageSystem`. They can manage system configuration, roles, plugins, schemes, and perform unrestricted actions like reloading configuration or converting bots to users.
*   **Team Administrator:** Users with permissions to manage teams (e.g., `PermissionCreateTeam`).
*   **Channel Administrator:** Users with permissions to manage specific channels (e.g., `PermissionManageChannelAccessRules`).
*   **Content Reviewer:** Users designated to review flagged content. They have access to specific post property values and flagging configurations that standard users do not.
*   **Team Content Reviewer:** A reviewer specifically assigned to a team, with permissions to view post property values within that team's context.
*   **Guest:** Users with restricted access. Business rules explicitly prevent guests from managing bookmarks in Direct/Group messages and restrict their file upload capabilities in certain contexts.
*   **Bot:** Automated users. Specific rules prevent bots from creating other bots or being assigned as owners of other bots.
*   **Regular User:** Standard authenticated users with permissions to create posts, join channels (if allowed), and manage their own profiles.

## 3. Key User Journeys and Workflows

### 3.1 System Administration

#### 3.1.1 Manage System Configuration
*   **Description:** Administrators can retrieve, update, and reload the server configuration.
*   **Workflow:**
    1.  **Retrieve Configuration:** User calls `getConfig`. The system applies read filters and masks sensitive fields (passwords, secrets) unless the user is a "local" client. Requires `SysconsoleReadPermissions`.
    2.  **Update Configuration:** User calls `updateConfig` with a partial configuration object. The system validates that the user has `SysconsoleWritePermissions`. It enforces constraints such as preventing the clearing of `SiteURL` and restricting changes to plugin upload directories in Cloud environments.
    3.  **Reload Configuration:** User calls `configReload`. The system reloads settings from the disk. This is restricted if the `RestrictSystemAdmin` experimental setting is enabled.

#### 3.1.2 Plugin Management
*   **Description:** Administrators manage the lifecycle of server plugins.
*   **Workflow:**
    1.  **Upload/Install:** User uploads a plugin file (`uploadPlugin`) or provides a URL (`installPluginFromURL`). The system checks if `PluginSettings.EnableUploads` is true and verifies the user has `sysconsole_write_plugins` permission.
    2.  **Activate:** User calls `enablePlugin` to activate an installed plugin.
    3.  **Manage Marketplace:** User can retrieve marketplace plugins (`getMarketplacePlugins`) or install from the marketplace (`installMarketplacePlugin`), ignoring the requested version to ensure the latest compatible version is used.

#### 3.1.3 Data Import and Export
*   **Description:** Administrators can bulk import data and export compliance reports.
*   **Workflow:**
    1.  **Import:** User uploads an import file. The system lists available imports (`TestListImports`). The user triggers processing, which runs as a background job (`TestImportInLocalMode`).
    2.  **Export:** User lists available export files and downloads them (`TestDownloadExport`). Deletion of export files is idempotent (`TestDeleteExport`).

### 3.2 Team and Channel Management

#### 3.2.1 Channel Lifecycle
*   **Description:** Users create and manage channels within teams.
*   **Workflow:**
    1.  **Create Channel:** User calls `createChannel` with a team ID and display name.
        *   **Validation:** System checks for `create_public_channel` or `create_private_channel` permission.
        *   **Constraints:** If `UseAnonymousURLs` is enabled with an Enterprise Advanced license, the channel name is auto-generated. Direct channels cannot be created via this endpoint.
    2.  **Update Privacy:** User calls `localUpdateChannelPrivacy`.
        *   **Constraint:** The default channel cannot be converted to a private channel.
    3.  **Patch Channel:** User calls `localPatchChannel` to partially update channel properties.

#### 3.2.2 Channel Membership
*   **Description:** Managing who has access to a channel.
*   **Workflow:**
    1.  **Add Member:** User calls `localAddChannelMember`.
        *   **Validation:** Members cannot be added to Direct Message or Group Message channels via this endpoint.
        *   **Group Constraints:** Users cannot be added to group-constrained channels unless they pass the group filter.
    2.  **Remove Member:** User calls `localRemoveChannelMember`.
        *   **Constraint:** Non-bot users cannot be removed from group-constrained channels.

#### 3.2.3 Channel Bookmarks
*   **Description:** Users save links or files within a channel for quick access.
*   **Workflow:**
    1.  **Create Bookmark:** User calls `createChannelBookmark`.
        *   **Validation:** Requires a valid license. Bookmarks cannot be created in deleted or archived channels.
        *   **Permissions:** Guests are forbidden from managing bookmarks in DMs/GMs. Permissions vary by channel type (Public/Private require specific permissions; DMs/GMs require membership).
    2.  **Update/Sort:** User calls `updateChannelBookmark` or `updateChannelBookmarkSortOrder`.

### 3.3 Messaging and Collaboration

#### 3.3.1 Creating and Managing Posts
*   **Description:** Users send messages, reply to threads, and manage post metadata.
*   **Workflow:**
    1.  **Create Post:** User calls `createPost`.
        *   **Checks:** System verifies `CreatePost` permission. If files are attached, `UploadFile` permission is checked.
        *   **Hardened Mode:** Posts are checked against hardened mode restrictions.
        *   **Burn-on-Read:** If the post is burn-on-read, the system ensures the author sees the revealed content immediately.
    2.  **Update Post:** User calls `updatePost` or `patchPost`.
    3.  **Interactions:** Users can pin/unpin posts (`pinPost`), set reminders (`setPostReminder`), or acknowledge posts (`acknowledgePost`).

#### 3.3.2 File Handling
*   **Description:** Users upload files to channels.
*   **Workflow:**
    1.  **Upload:** User calls `uploadFileStream`.
        *   **Dispatch:** The system routes the request to `uploadFileSimple` (raw body) or `uploadFileMultipart` (form data) based on content type.
        *   **Validation:** `EnableFileAttachments` must be true. User must have `upload_file` permission. Uploads to restricted DMs are prohibited.

#### 3.3.3 Reactions
*   **Description:** Users react to posts with emojis.
*   **Workflow:**
    1.  **Save Reaction:** User calls `SaveReaction` (evidenced in `reaction_test.go`).
        *   **Validation:** Emoji names must be 1-64 characters. Duplicate reactions are ignored.
        *   **Permissions:** User must have `Add Reaction` permission. Reactions cannot be added to posts in archived channels.

### 3.4 User and Access Management

#### 3.4.1 Bot Account Management
*   **Description:** Creating and managing bot accounts.
*   **Workflow:**
    1.  **Create Bot:** User calls `createBot`.
        *   **Constraint:** `EnableBotAccountCreation` must be true. A bot cannot create another bot.
    2.  **Assign Owner:** User calls `assignBot`.
        *   **Validation:** A bot cannot be assigned to another bot as the owner.
    3.  **Convert Bot:** System Admin calls `convertBotToUser` to convert a bot to a regular user.

#### 3.4.2 Custom Profile Attributes (CPA)
*   **Description:** Administrators define custom fields for user profiles.
*   **Workflow:**
    1.  **Define Fields:** Admin calls `createCPAField` or `patchCPAField`.
        *   **Requirements:** Requires Enterprise license and `PermissionManageSystem`. Field names are trimmed.
    2.  **Manage Values:** User calls `patchCPAValues` to update their own attributes.
        *   **Constraint:** Non-admins cannot update values for "admin-managed" fields.

#### 3.4.3 Access Control Policies (ABAC)
*   **Description:** Managing Attribute-Based Access Control policies using CEL expressions.
*   **Workflow:**
    1.  **Create Policy:** User calls `createAccessControlPolicy`.
        *   **Permissions:** Creating a Parent policy requires `PermissionManageSystem`. Creating a Channel policy requires `PermissionManageChannelAccessRules`.
    2.  **Validate Expression:** User calls `checkExpression` to validate CEL syntax.
    3.  **Assign Policy:** User calls `assignAccessPolicy` to link a policy to a resource.

### 3.5 Moderation and Compliance

#### 3.5.1 Content Flagging
*   **Description:** Reviewing and flagging inappropriate content.
*   **Workflow:**
    1.  **Flag Post:** User calls `flagPost`.
        *   **Requirements:** Requires Enterprise Advanced license and feature enabled.
    2.  **Review Configuration:** Content Reviewer calls `getFlaggingConfiguration`.
        *   **Enrichment:** Response includes extra fields (e.g., notification settings) only if the requester is a verified reviewer.
    3.  **Inspect Post:** Reviewer calls `getPostPropertyValues` to see details of a flagged post. This is restricted to reviewers.

## 4. Business Process Flows

### 4.1 Channel Creation Flow
```mermaid
sequenceDiagram
    actor User
    participant API as API (channel.go)
    participant App as App Layer

    User->>API: POST /channels (CreateChannel)
    API->>API: Validate Permissions (create_public/private_channel)
    API->>API: Validate Input (team_id, display_name)
    alt UseAnonymousURLs Enabled + Enterprise License
        API->>API: Auto-generate Channel Name
    end
    API->>App: CreateChannel logic
    App-->>API: Channel Created
    API-->>User: 201 Created (Channel Object)
```

### 4.2 File Upload Flow
```mermaid
sequenceDiagram
    actor User
    participant API as API (file.go)
    participant Handler as Upload Handler

    User->>API: POST /files
    API->>API: Check EnableFileAttachments config
    API->>API: Check upload_file permission
    API->>API: Check Content-Type
    alt Simple Upload
        API->>Handler: uploadFileSimple
    else Multipart Upload
        API->>Handler: uploadFileMultipart
    end
    Handler-->>API: FileInfo
    API-->>User: 201 Created (FileLinks)
```

## 5. Edge Cases and Error Handling

*   **Configuration Constraints:**
    *   Attempting to clear the `SiteURL` via API when it is already set results in a constraint error.
    *   `Elasticsearch` autocomplete cannot be enabled if the index check fails.
*   **Channel Constraints:**
    *   Converting the default channel to a private channel is forbidden.
    *   Adding members to Direct Message (DM) or Group Message (GM) channels via the standard add member endpoint is forbidden.
    *   Non-bot users cannot be removed from group-constrained channels.
*   **Post Constraints:**
    *   Users cannot attach files uploaded by a different user to a post unless they have specific permissions.
    *   System post types (e.g., `PostTypeSystemGeneric`) cannot be created via the standard API.
    *   A post's `RootId` must point to a valid root post, not another child post.
*   **Role Constraints:**
    *   Patching the `system_admin` role requires `manage_system` permission.
    *   Modifying permissions for guest roles requires an Enterprise license with `GuestAccountsPermissions`.
*   **Bot Constraints:**
    *   If a user lacks permission to read a bot they own, the system pretends the bot does not exist (returns 404).

## 6. Permission and Access Control Scenarios

*   **Read vs. Write Configuration:** `SysconsoleReadPermissions` is required to view config, while `SysconsoleWritePermissions` is required to update it. Specific fields (like `PluginSettings.EnableUploads`) cannot be modified by System Admins, only by Local mode clients.
*   **Role-Based Access Control (RBAC):**
    *   **Teams:** `PermissionViewTeam` is required to view a team, unless it is public and open, in which case `PermissionListPublicTeams` suffices.
    *   **Posts:** `CreatePost` is required for posting. `CreatePostPublic` acts as a fallback for open channels.
*   **Feature Flag Gating:**
    *   **Content Flagging:** Requires Enterprise Advanced license and explicit configuration enablement.
    *   **Custom Profile Attributes:** Requires Enterprise license.
    *   **Access Control Policies:** Requires `AttributeBasedAccessControl` feature flag.
*   **Reviewer Permissions:** Content Reviewers have elevated access to post properties and configuration details that standard users cannot see.

## 7. Common Usage Patterns

*   **Audit Logging:** Most state-changing operations (config updates, role patches, bot creation, group modifications) trigger audit records to track success/failure.
*   **License Checks:** Enterprise features (Content Flagging, Custom Profile Attributes, Guest Account Permissions) consistently check for valid licenses before processing.
*   **Pagination:** List operations (e.g., `getBots`, `getRolesByNames`) often enforce limits (e.g., max 100 names per request) or support pagination parameters.
*   **Soft Delete:** Many resources (Channels, Groups) support "restore" operations (`localRestoreChannel`, `restoreGroup`), indicating a soft-delete pattern is in use.


---

## Summary

# Use Cases Documentation: `server/channels/api4`
