# Interfaces: server/channels/api4

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/api4`

---

# Interfaces Documentation: `server/channels/api4`

## Overview
The `server/channels/api4` module serves as the primary API v4 controller layer for the Channels Core subsystem. It exposes a comprehensive set of REST endpoints for managing core Mattermost entities, including users, teams, channels, posts, files, roles, and bots. The module acts as the integration point between external HTTP clients and the internal application logic, enforcing authentication, authorization, licensing constraints, and business rules.

## Key API Endpoints

The following endpoints are explicitly defined and handled within this module. Note that specific URL paths are derived from the resource descriptions and initialization functions found in the analysis data.

### Configuration
*   **`/config`**
    *   **GET**: Retrieves the sanitized server configuration. Requires `SysconsoleReadPermissions`. Sensitive fields (passwords, secrets) are masked for non-local clients.
    *   **PUT**: Updates the server configuration. Requires `SysconsoleWritePermissions`. Enforces constraints such as preventing changes to the SiteURL if set, protecting plugin settings, and validating Elasticsearch settings.
    *   **POST**: Reloads the configuration from the disk.

### Users & Authentication
*   **User Management**: Endpoints for user creation, retrieval, profile updates, password management, and MFA.
*   **Authentication**: Login and logout endpoints.
    *   *Rate Limiting*: Login endpoints are rate-limited (e.g., 5 requests per second, burst of 10) to prevent brute force attacks.
*   **Sessions & Tokens**: Management of user sessions and access tokens.
*   **SSO**: Includes a deprecated endpoint for SSO code exchange (`loginSSOCodeExchange`).

### Teams
*   **Lifecycle**: Create, update, delete, patch, and restore teams.
    *   *Constraints*: Team creation is restricted by cloud license limits. If `UseAnonymousURLs` is enabled with an Enterprise Advanced license, team names are auto-generated.
*   **Members**: Add, remove, and invite team members.
    *   *Constraints*: Batch addition of members is limited to a maximum of 256 users.
*   **Metadata**: Endpoints for team stats, icons, and search.

### Channels
*   **Lifecycle**: Create, update, delete, patch, move, and restore channels.
    *   *Constraints*: The default channel cannot be converted to private. Direct Message channels cannot be created via the standard CreateChannel API.
*   **Members**: Add and remove channel members.
    *   *Constraints*: Members cannot be added/removed from Direct Message or Group Message channels via standard endpoints. Group-constrained channels enforce group filter checks.
*   **Bookmarks**: Create, update, and sort channel bookmarks.
    *   *Constraints*: Requires a valid license. Guests are restricted in DMs/GMs. Bookmarks cannot be modified in deleted channels.
*   **Local Operations**: Specific endpoints for local channel management (e.g., `localCreateChannel`, `localPatchChannel`).

### Posts
*   **CRUD**: Create, retrieve, update, delete, and patch posts.
    *   *Constraints*: Supports ephemeral posts and burn-on-read messages. System post types cannot be created via the standard API.
*   **Search**: Search posts within a team or across all teams.
*   **Metadata**: Manage post flags, pins, reminders, acknowledgements, and edit history.
*   **Threading**: Retrieve post threads and move threads between channels.

### Files
*   **Upload**: Handles file uploads via both simple POST (raw body) and `multipart/form-data` (streaming).
    *   *Constraints*: Requires `EnableFileAttachments` configuration to be true. Users must have `upload_file` permission. Requests with `Content-Length` of 0 are rejected.
*   **Management**: Retrieve file info and search for files.

### Roles & Permissions
*   **Management**: List all roles, get specific roles (by ID or name), and batch fetch roles.
    *   *Constraints*: Retrieving all roles requires `manage_system` permission.
*   **Patching**: Update role permissions via PATCH.
    *   *Constraints*: Modifying `system_admin` or protected system roles requires `manage_system` permission. Modifying guest roles requires specific license features.

### Schemes
*   **Management**: Create, retrieve, patch, and delete permission schemes.
    *   *Constraints*: Requires a license with `CustomPermissionsSchemes` enabled or Professional SKU. Requires `sysconsole_write_user_management_permissions`.
*   **Associations**: Retrieve teams and channels associated with specific schemes.

### Groups
*   **Management**: Create, retrieve, update, delete, and restore groups.
    *   *Constraints*: Only custom groups can be created via API. Group names cannot be reserved words ('all', 'here').
*   **Syncables**: Link and unlink groups with teams and channels.
*   **Members**: Add and delete group members.

### Bots
*   **Management**: Create, patch, retrieve, list, enable, disable, and delete bots.
    *   *Constraints*: Requires `EnableBotAccountCreation` setting. Bots cannot be assigned to other bots.
*   **Conversion**: Convert a bot account to a regular user account.

### Plugins
*   **Management**: Upload, install (from URL or Marketplace), enable, disable, and remove plugins.
    *   *Constraints*: Requires `sysconsole_write_plugins` permission. Uploads are disabled if `PluginSettings.EnableUploads` is false.
*   **Marketplace**: Retrieve marketplace plugins and manage first admin visit status.

### Access Control (ABAC)
*   **Policies**: Create, retrieve, delete, and assign Access Control Policies.
    *   *Constraints*: Requires `AttributeBasedAccessControl` feature flag.
*   **Expressions**: Check syntax, test, and validate CEL (Common Expression Language) expressions.
    *   *Constraints*: Non-system admins must provide a Channel ID for expression checks.

### Content Flagging
*   **Management**: Retrieve configuration, flag posts, and get post property values.
    *   *Constraints*: Requires Enterprise Advanced license and feature flag enabled. Only "Team Content Reviewers" can access specific endpoints.

### Custom Profile Attributes (CPA)
*   **Fields**: Create, list, patch, and delete CPA fields.
    *   *Constraints*: Requires Enterprise license and `PermissionManageSystem`.
*   **Values**: Patch and list CPA values for users.
    *   *Constraints*: Non-admins cannot update admin-managed fields.

### OAuth
*   **Apps**: Create, update, and retrieve OAuth applications.
    *   *Constraints*: Requires `Manage OAuth` permission and `EnableOAuthServiceProvider` configuration. Only System Admins can create apps with `IsTrusted` set to true.

### Import/Export
*   **Import**: List, process (via background job), and delete import files.
    *   *Constraints*: Requires System Admin or local client permissions.
*   **Export**: List, download, and delete compliance export files.
    *   *Constraints*: Requires System Admin permissions.

## Authentication & Authorization

### Mechanisms
*   **Session-Based Authentication**: The majority of endpoints require a valid session, enforced via middleware (e.g., `APISessionRequired`).
*   **Local Mode**: Certain sensitive operations (e.g., reloading config, modifying specific plugin settings) are restricted to "local mode" clients or require specific system admin permissions.

### Authorization Rules
The module enforces granular permissions based on the resource and action. Examples explicitly found in the code include:
*   `SysconsoleReadPermissions` / `SysconsoleWritePermissions` (Configuration)
*   `CreatePost` / `UploadFile` (Posts)
*   `create_public_channel` / `create_private_channel` (Channels)
*   `manage_system` (System-wide operations)
*   `sysconsole_write_plugins` (Plugin management)
*   `PermissionEditCustomGroup` (Group management)

### Licensing & Feature Flags
Access to specific API functionality is gated by license checks and feature flags:
*   **Enterprise Advanced**: Required for Content Flagging, Anonymous URLs, and specific Guest Account features.
*   **Professional SKU**: Required for Custom Permissions Schemes.
*   **Feature Flags**:
    *   `AttributeBasedAccessControl`: Enables Access Control Policy endpoints.
    *   `EnableBotAccountCreation`: Controls bot creation availability.

## Protocols & Formats

### HTTP/REST
*   **Protocol**: HTTP/1.1.
*   **Request Formats**:
    *   `application/json`: Standard for most API requests and responses.
    *   `multipart/form-data`: Used for file uploads.
    *   Raw binary body: Used for simple file uploads where metadata is in query parameters.
*   **Response Formats**:
    *   JSON: Standard response body.
    *   HTTP Status Codes: Used to indicate success or failure (e.g., 201 Created, 403 Forbidden).

### WebSocket
*   **Protocol**: The module includes logic to upgrade incoming HTTP requests to WebSocket connections (file: `websocket.go`).
*   **Events**: The system publishes WebSocket events for state changes (e.g., `WebsocketEventChannelBookmarkCreated`).

### Common Expression Language (CEL)
*   **Usage**: Used within the Access Control endpoints to define and validate policy expressions.

## Error Handling

*   **Structured Errors**: The module consistently uses `model.AppError` for structured error reporting.
*   **Status Codes**: Appropriate HTTP status codes are returned based on error types (e.g., 400 Bad Request for validation, 403 Forbidden for permissions, 404 Not Found for missing resources).
*   **Audit Logging**: Audit records are generated and logged for significant state changes, such as configuration updates, role modifications, and group changes.

## External Integrations

*   **Plugin Marketplace**: The API interacts with external URLs to install plugins from the Mattermost marketplace (`installMarketplacePlugin`).
*   **Remote Clusters**: The module provides endpoints for secure communication and data synchronization between remote Mattermost clusters (file: `remote_cluster.go`).
*   **Webhooks**: Supports incoming and outgoing webhooks for integration with external systems (file: `webhook.go`).


---

## Summary

# Interfaces Documentation: `server/channels/api4`
