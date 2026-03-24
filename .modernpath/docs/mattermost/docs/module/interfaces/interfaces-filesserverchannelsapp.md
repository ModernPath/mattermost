# Interfaces: server/channels/app

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app`

---

# Interfaces Documentation: server/channels/app

This module serves as the primary integration and orchestration layer for the Channels Core, managing communication between the server, plugins, external integrations (webhooks/interactive actions), and mobile push proxies.

## 1. External HTTP & Integration APIs

The module facilitates communication with external services and handles interactive elements within the Mattermost interface.

### Interactive Integration Actions
The system processes interactive elements (buttons, menus) in posts by communicating with external integration URLs.
*   **Handler:** `DoPostActionWithCookie` (`integration_action.go`)
*   **Protocol:** HTTP POST
*   **Request Format (`model.PostActionIntegrationRequest`):** Contains the context of the action, including the `TriggerId` for secure callbacks.
*   **Response Format (`model.PostActionIntegrationResponse`):** Expected from the external service to update the post or trigger a dialog.
*   **Constraints:** 
    *   Requests are subject to `ServiceSettings.OutgoingIntegrationRequestsTimeout`.
    *   Response bodies are limited to `MaxIntegrationResponseSize`.
    *   Preserves original post attributes like pins and reactions during updates.

### Mobile Push Notifications
The module constructs and dispatches notifications to a mobile push proxy.
*   **Protocol:** HTTP with JWT Signing (`notification_push.go`)
*   **Security:** Uses `pushJWTClaims` to sign payloads for verification by the push proxy.
*   **Payload Types:** `clear`, `message`, `update_badge`.
*   **Logic:** Content varies based on `PushNotificationContents` settings (Full vs. Generic) and channel type (DM vs. Public).

### Remote Cluster Synchronization
Used for Shared Channels to synchronize data between independent Mattermost instances.
*   **Handler:** `SelfReferentialSyncHandler` (found in `shared_channel_sync_self_referential_utils_test.go`)
*   **Endpoints Simulated/Used:**
    *   `sharedchannel_sync`: For synchronizing post and channel data.
    *   `ping`: For heartbeat checks between clusters.
    *   `invite`: For cross-cluster channel invitations.
*   **Authentication:** Uses Remote Cluster tokens validated via constant-time comparison.

## 2. Plugin Interfaces & Routing

The module acts as a bridge between the core server and the plugin ecosystem.

### Plugin HTTP Routing (`plugin_requests.go`)
*   **External Plugin Requests:** `ServePluginRequest` routes external HTTP traffic to specific plugin IDs.
*   **Internal Plugin Requests:** `ServeInternalPluginRequest` allows the core server to communicate with plugins using a trusted `com.mattermost.server` ID.
*   **Inter-Plugin Requests:** `ServeInterPluginRequest` facilitates communication between two plugins.
*   **Public Assets:** `ServePluginPublicRequest` serves static files from the plugin's `public` directory.

### Plugin API Bridge (`plugin_api.go`)
A facade providing plugins with controlled access to server internals:
*   **Configuration:** `LoadPluginConfiguration`, `SavePluginConfig`, `GetConfig`.
*   **Execution:** `ExecuteSlashCommand` allows plugins to trigger commands.
*   **Entity Management:** Methods for `CreateTeam`, `CreateUser`, `GetTeam`, and `UpdatePreferencesForUser`.
*   **Audit Logging:** `LogAuditRecWithLevel` ensures plugin-initiated actions are attributed via the `plugin_id` parameter.

## 3. Authentication & Session Management

Session validation and creation are handled in `session.go`.

### Authentication Mechanisms
*   **Standard Sessions:** Validated via session tokens with idle timeout enforcement.
*   **Cloud API Keys:** Authenticated via the `MM_CLOUD_API_KEY` environment variable (`GetCloudSession`).
*   **Remote Cluster Tokens:** Authenticated via cluster-specific tokens (`GetRemoteClusterSession`).
*   **Guest Magic Links:** Validated tokens that either log in existing users or initiate guest account creation (`user.go`).

### Session Constraints
*   **Rate Limiting:** Users are limited to a maximum of **500 active sessions**. The oldest sessions are automatically revoked when this limit is exceeded.
*   **MFA:** Requests to plugins are treated as unauthenticated if a user has MFA enabled but has not yet completed the challenge (`plugin_requests.go`).

## 4. Real-time & Event Protocols

### WebSocket Communication
The module broadcasts system changes to clients via a WebSocket hub.
*   **Event Types Evidenced:**
    *   `sendAcknowledgementEvent`: Triggered when a post is acknowledged or the acknowledgement is deleted.
    *   `UpdateTeam`: Broadcasts when team metadata changes.
    *   `notifyPluginEnabled`: Coordinates with cluster peers to notify clients when a plugin becomes active.
*   **Fuzzing:** `webhub_fuzz.go` provides a harness for testing the `dummyWebsocketHandler`, which upgrades HTTP connections and pumps messages.

### PubSub & Cluster Messaging
*   **Plugin Synchronization:** `SyncPlugins` uses cluster messaging to ensure all nodes in a High Availability (HA) setup have the same plugin versions before notifying clients.
*   **Role Updates:** `SendUpdatedRoleEvent` broadcasts role changes across the cluster.

## 5. Data Protocols

### Bulk Import/Export (`import.go`)
*   **Format:** JSONL (JSON Lines) for data records.
*   **Attachments:** Supported via ZIP archives.
*   **Validation:** Requires import data version `1`.
*   **Batching:** Posts are batched in groups of 1000 during import to optimize performance.

### Slash Commands (`command.go`)
*   **Trigger:** Must start with `/`.
*   **Normalization:** Triggers are converted to lowercase for matching.
*   **Precedence:** Plugin commands > Custom commands > Built-in commands.
*   **Autocomplete:** `ListAutocompleteCommands` provides dynamically filtered suggestions based on user permissions and server configuration.

## 6. Error Handling & Status Codes

The module uses a standardized error structure (`*model.AppError`):
*   **Structure:** Includes a Message ID (for localization), a detailed error message, and an HTTP Status Code.
*   **Common Patterns:**
    *   `404 Not Found`: Returned when channels, posts, or users are missing.
    *   `400 Bad Request`: Returned for validation failures (e.g., archived channel interactions, expired acknowledgement deletion window).
    *   `403 Forbidden`: Returned for permission violations (e.g., guest access restrictions, restricted DM posting).
    *   `409 Conflict`: Returned during team or user creation if unique identifiers (names/emails) already exist.


---

## Summary

# Interfaces Documentation: server/channels/app
