# Use Cases: server/channels/app

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app`

---

# Use Cases Documentation: server/channels/app

This documentation describes the user workflows and business processes implemented within the `server/channels/app` module, based on the provided code analysis.

## Overview
The `channels/app` module serves as the core orchestration layer for the Mattermost Channels subsystem. It implements the business logic for messaging (posts, notifications, scheduling), user lifecycle (onboarding, sessions), team management, and extensibility (plugins, integrations).

## User Roles and Personas
The following roles are explicitly evidenced in the code through permission checks, role inheritance logic, and specialized workflows:

*   **System Admin:** Can manage plugins, configure server-wide settings, create users, and manage access control policies.
*   **Team Admin:** Manages team-specific settings and members.
*   **Member:** Standard user capable of creating posts, using integrations, and managing personal preferences.
*   **Guest:** Restricted user role; access to persistent notifications and other features is subject to specific configuration (e.g., `AllowPersistentNotificationsForGuests`).
*   **Bot:** Automated accounts managed via the `bot.go` logic, capable of posting and interacting with integrations.
*   **Remote User:** Users from external clusters in shared channel scenarios; explicitly excluded from certain local actions like session creation.

---

## Key User Journeys & Workflows

### 1. Advanced Messaging & Post Lifecycle
Users interact with the system primarily through post creation and management.

*   **Standard Post Creation:** Users create posts which undergo validation (channel status, DM restrictions) and deduplication via `PendingPostId` to prevent duplicate messages during network retries.
*   **Scheduled Posting:** Users can schedule posts to be sent at a future time. The system validates the user's status and channel permissions at the time of execution.
*   **Persistent Notifications:** For critical messages, users can trigger notifications that repeat at configured intervals until a mentioned user interacts with the post (replies, reacts, or acknowledges).
    *   *Constraint:* The post owner's own actions do not resolve the notification.
*   **Post Acknowledgments:** Users can explicitly acknowledge a post.
    *   *Constraint:* Acknowledgments can only be deleted within a 5-minute window of creation.
*   **Content Flagging (Reporting):** Users can report posts for review. Flagged content and its replies can be automatically hidden from view based on team configuration.

### 2. User Onboarding & Session Management
The module manages how users enter the system and maintain their authenticated state.

*   **Invitation Workflows:** Users join teams via invitation tokens, guest magic links, or team-specific invite IDs. The system validates email domains against allowed lists during this process.
*   **Session Security:**
    *   Users are limited to a maximum of 500 active sessions; the oldest are revoked when the limit is reached.
    *   Sessions are automatically revoked if they exceed idle timeouts, except for specific types like OAuth or mobile app sessions.
    *   MFA (Multi-Factor Authentication) is enforced for plugin requests; unactivated MFA results in unauthenticated status.

### 3. Integration & Extensibility
Users interact with external tools and custom logic through several interfaces.

*   **Slash Commands:** Users execute commands (e.g., `/status`). The system resolves these through a precedence chain: Plugins > Custom Commands > Built-in Handlers.
*   **Interactive Post Actions:** Users interact with buttons or menus within posts. The system forwards these actions to external integration URLs, preserving post attributes like pins and reactions during the update.
*   **Plugin Interaction:** Users utilize features provided by plugins. The system manages the secure routing of these requests, including CSRF protection and header sanitization.

### 4. Cross-Cluster Collaboration (Shared Channels)
For organizations using multiple Mattermost instances, the module facilitates synchronized communication.

*   **Shared Channel Sync:** Channel memberships and user profiles are synchronized across remote clusters.
*   **Global User Sync:** The system synchronizes user data (excluding bots and inactive users) in batches, using cursors (`LastGlobalUserSyncAt`) to track progress.

---

## Business Process Flows

### Team Limit Enforcement
The system automatically manages team availability based on license constraints:
1.  **Archiving:** If active teams exceed the license limit, the oldest teams (by `CreateAt`) are automatically archived and soft-deleted.
2.  **Restoration:** If capacity becomes available, previously archived teams are restored, prioritizing the oldest ones.

### Notification Fan-Out Process
When a post is created, the system executes a complex notification workflow:
1.  **Parallel Data Fetching:** Simultaneously retrieves user profiles, channel member properties, group mentions, and thread followers.
2.  **Mention Logic:** Determines explicit mentions and thread participants.
3.  **Push Notification Dispatch:**
    *   Checks license and server configuration.
    *   Consults plugin hooks (`NotificationWillBePushed`) for potential modification or rejection.
    *   Signs the payload with JWT and dispatches to the push proxy.

### Bulk Data Import
Administrators can perform large-scale data migrations:
1.  **Validation:** Checks JSONL file versioning and attachment paths.
2.  **Concurrent Processing:** Uses a worker pool to process lines.
3.  **Batching:** Accumulates posts (up to 1000) before performing database writes to optimize performance.

---

## Permission & Access Control Scenarios

*   **Archived Channels:** Users are prevented from posting, acknowledging, or flagging content in channels marked as deleted (`DeleteAt > 0`).
*   **Restricted DMs:** Users cannot post to Direct Message channels if they do not share a common team, unless specifically permitted.
*   **Guest Restrictions:** Guests are restricted from resolving persistent notifications unless `AllowPersistentNotificationsForGuests` is enabled.
*   **Plugin Security:** Internal server-to-plugin requests are identified by a specific `com.mattermost.server` ID to ensure trust.

---

## Common Usage Patterns

*   **Idempotent Retries:** Clients use `PendingPostId` when creating posts to ensure that if a request is sent twice due to a timeout, only one post is created.
*   **Ephemeral Responses:** Many slash commands and integrations return "ephemeral" messages visible only to the user who triggered the action.
*   **Subpath Routing:** The server supports being hosted on a subpath (e.g., `example.com/mattermost`), with the router automatically adjusting based on configuration.


---

## Summary

# Use Cases Documentation: server/channels/app
