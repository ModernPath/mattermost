# Use Cases: server/channels/store/storetest

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/store/storetest`

---

This documentation describes the user workflows and business processes supported by the Mattermost Data Access Layer, as evidenced by the integration tests in the `server/channels/store/storetest` module.

## Overview
The `storetest` module defines the functional requirements and business constraints for the system's persistence layer. It serves as the "contract" for how users, messages, channels, and administrative processes interact with the underlying database.

## User Roles and Personas
The following roles are explicitly defined within the store logic and access control tests:
*   **System Admin:** Manages compliance exports, system-wide configurations, background jobs, and license-related notifications.
*   **User:** The standard persona capable of messaging, managing personal sidebar categories, setting statuses, and joining teams/channels.
*   **Guest:** A restricted user type with specific counting and visibility rules within channels and teams.
*   **Bot:** A non-human actor associated with an owner (User), capable of performing actions within the system but subject to "orphaned" status if the owner is deleted.

## Key User Journeys and Workflows

### 1. Messaging and Threaded Conversations
Users interact with a complex messaging lifecycle that maintains data integrity across threads:
*   **Creating Replies:** When a user replies to a post, the system automatically updates the root post's `ReplyCount` and `UpdateAt` timestamp. It also adds the user to the thread's participant list (`post_store.go`, `thread_store.go`).
*   **Post Reminders:** Users can set and retrieve reminders for specific posts to facilitate follow-up actions (`post_store.go`).
*   **Content Acknowledgement:** Users can acknowledge posts (e.g., via a "read" or "check" mechanism). Consecutive saves by the same user update the `AcknowledgedAt` timestamp rather than creating duplicates (`post_acknowledgements_store.go`).
*   **Draft Management:** Users can save, update, and retrieve message drafts before finalized posting (`draft_store.go`).

### 2. Channel Organization and Discovery
Users manage their workspace through structured channel interactions:
*   **Sidebar Categorization:** Users organize channels into custom categories (e.g., "Favorites," "Channels," "Direct Messages"). The system handles concurrent category creation and automatically sorts "Favorites" alphabetically by display name (`channel_store_categories.go`).
*   **Channel Discovery:** Users can search for public channels within a team or search for "more channels" they have not yet joined (`channel_store.go`).
*   **Auto-Translation:** Users can enable auto-translation for specific channels. The system determines the active destination languages based on the locales of all enabled users in that channel (`autotranslation.go`).

### 3. Presence and Status Management
The system tracks user availability through automated and manual status updates:
*   **Status Transitions:** Users can set their status to Online, Away, or Do Not Disturb (DND).
*   **DND Expiration:** A business process automatically reverts a user's status from DND to their previous status (e.g., Online) once a specified `DNDEndTime` is reached (`status_store.go`).

### 4. Account and Security Management
*   **Personal Access Tokens:** Users can create tokens for API access. Deleting or disabling a token triggers a workflow that automatically invalidates and deletes the associated user session (`user_access_token_store.go`).
*   **MFA and Authentication:** The system enforces uniqueness for usernames and emails during creation and manages Multi-Factor Authentication (MFA) settings (`user_store.go`).

## Business Process Flows

### Compliance and Auditing
Administrators perform legal and regulatory audits through a specialized workflow:
*   **Filtered Exports:** Admins generate message exports filtered by date ranges, specific user emails, or keyword searches.
*   **Batching:** Large exports are handled via cursor-based pagination to ensure system stability during data retrieval (`compliance_store.go`).

### Shared Channel Synchronization
For organizations using cross-cluster communication:
*   **Remote Synchronization:** The system manages "home" and "remote" shared channels, tracking user synchronization states and attachment metadata across different server clusters (`shared_channel_store.go`).

### Background Job Management
The system ensures operational reliability for long-running tasks:
*   **Unique Job Execution:** The `SaveOnce` rule prevents duplicate background jobs of the same type from running simultaneously, even under concurrent load (`job_store.go`).
*   **Optimistic Locking:** Concurrent updates to job statuses are managed via optimistic locking to prevent data corruption (`job_store.go`).

## Permission and Access Control Scenarios
*   **Team Membership Limits:** The system enforces a maximum user limit per team (e.g., 50 users), preventing further additions once the constraint is met (`user_store.go`).
*   **Role Scoping:** Permissions are managed through a hierarchy of roles and schemes. The system supports "soft deletes" for roles, where they are marked as deleted but retained for historical integrity (`role_store.go`).
*   **Content Flagging Reviewers:** Admins can configure common reviewers or team-specific reviewers for content moderation. Saving a new configuration replaces the previous one entirely (`content_flagging_store.go`).

## Edge Cases and Error Handling
*   **Duplicate Prevention:** Saving a user with an existing email or username results in a validation error.
*   **Link Metadata Collisions:** The system handles URL hash collisions, ensuring that different web links with the same hash do not overwrite each other's preview metadata (`link_metadata_store.go`).
*   **Orphaned Data Cleanup:** The system identifies and cleans up "orphaned" rows in channel history and "orphaned" bots whose owners have been removed (`channel_member_history_store.go`, `bot_store.go`).
*   **Soft vs. Permanent Deletion:** Most user-facing entities (posts, channels, bots) utilize soft deletion (setting `DeleteAt`), while administrative retention policies perform permanent batch deletions (`post_store.go`, `retention_policy_store.go`).


---

## Summary

This documentation describes the user workflows and business processes supported by the Mattermost Data Access Layer, as evidenced by the integration tests in the `server/channels/store/storetest` module.
