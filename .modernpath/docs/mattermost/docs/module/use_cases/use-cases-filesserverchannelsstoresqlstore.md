# Use Cases: server/channels/store/sqlstore

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/store/sqlstore`

---

# Use Cases Documentation: `server/channels/store/sqlstore`

## Overview
This module serves as the Data Access Layer (DAL) for the system's core business entities. It implements the persistence logic for user workflows, business processes, and system configuration. The module enforces critical business rules at the database level, including data validation, role resolution, compliance auditing, and state management for asynchronous processes.

**Note:** This module is a backend data store implementation. It does not define user interface (UI) routes or controllers directly. The "User Workflows" described below represent the business logic and data processes that support higher-level application features.

## User Roles and Personas
*   **Status:** Not explicitly defined in code as distinct persona classes.
*   **Evidence:** The code references system-level roles (e.g., `system_guest`, `system_user`, `system_admin`) within business logic for authorization and filtering, but does not define a specific "User Persona" entity. Access control is determined by these role strings and scheme-derived permissions.

## Key User Journeys and Workflows

### 1. Content Creation and Management

#### 1.1. Posting Messages
*   **Workflow:** Users create messages that are persisted to the database. This includes standard messages, replies, and special system messages (e.g., join/leave events).
*   **Implementation:** `SqlPostStore.SaveMultiple`
*   **Business Rules:**
    *   **Replies:** Posts with a `RootId` increment the parent post's `ReplyCount`.
    *   **System Messages:** Join/Leave messages do not increment the channel's total message count.
    *   **Burn on Read:** Posts marked as "burn on read" must include an `expire_at` property and cannot have a `RootId`.
    *   **Timestamps:** Channel `LastPostAt` and `LastRootPostAt` are updated to the maximum `CreateAt` of the saved posts.

#### 1.2. Managing Drafts
*   **Workflow:** Users can save drafts of messages in progress. The system automatically upserts drafts and performs cleanup operations.
*   **Implementation:** `SqlDraftStore.Upsert`, `SqlDraftStore.DeleteOrphanDraftsByCreateAtAndUserId`
*   **Business Rules:**
    *   **Uniqueness:** Drafts are uniquely identified by the combination of `UserId`, `ChannelId`, and `RootId`.
    *   **Cleanup:** Drafts with empty messages are deleted. Drafts replying to deleted posts ("orphans") are deleted.
    *   **Size:** Drafts cannot exceed the maximum character limit defined by the database schema.

#### 1.3. Scheduled Posting
*   **Workflow:** Users schedule posts to be published at a future time. The system retrieves pending posts for processing and handles failures.
*   **Implementation:** `SqlScheduledPostStore.GetPendingScheduledPosts`, `UpdateOldScheduledPosts`
*   **Business Rules:**
    *   **Scope:** Scheduled posts are retrieved for a specific team ID, or for Direct Messages/Group Messages if the team ID is empty.
    *   **Archived Channels:** Posts scheduled for archived channels are still returned to the user.
    *   **Failure Handling:** Old scheduled posts that were not processed are marked with an `UnableToSend` error code.

### 2. Organization and Structure

#### 2.1. Team and Channel Management
*   **Workflow:** Users create and update teams and channels. The system resolves user permissions based on explicit roles and scheme defaults.
*   **Implementation:** `SqlTeamStore.Save`, `SqlChannelStore.getChannelRoles`
*   **Business Rules:**
    *   **Uniqueness:** Team names must be unique within the system.
    *   **Role Resolution:**
        *   Channel Scheme default roles take precedence over Team Scheme default roles.
        *   Explicit roles are distinguished from scheme-derived roles during data mapping.
    *   **Immutability:** When updating a team, the original `CreateAt` timestamp must be preserved.

#### 2.2. Sidebar Organization
*   **Workflow:** The system manages user sidebar categories (Favorites, Channels, DMs) and supports custom categories.
*   **Implementation:** `SqlChannelStore.CreateInitialSidebarCategories`, `SqlChannelStore.MigrateFavoritesToSidebarChannels`
*   **Business Rules:**
    *   **Initialization:** Default categories are created with deterministic IDs based on `UserId` and `TeamId` to prevent duplicates.
    *   **Migration:** Favorite channels are migrated from the legacy `Preferences` table to the `SidebarChannels` table, ordered by `DisplayName` and `Name`.
    *   **Sorting:** New custom categories are placed immediately after the 'Favorites' category if it exists; otherwise, they become the first category.

#### 2.3. Channel Bookmarks
*   **Workflow:** Users create, reorder, and delete bookmarks within channels, including attaching files.
*   **Implementation:** `SqlChannelBookmarkStore.Save`, `SqlChannelBookmarkStore.UpdateSortOrder`
*   **Business Rules:**
    *   **Limits:** A channel cannot exceed the maximum number of allowed bookmarks.
    *   **File Attachments:** A file cannot be attached to a bookmark if it is already attached to another active bookmark, used in a post, or owned by a different system entity.
    *   **Reordering:** Sort order updates are executed within a transaction to ensure data integrity.

### 3. User Management and Access Control

#### 3.1. User Lifecycle and Authentication
*   **Workflow:** Users are created, updated, and deactivated. The system manages authentication tokens and OAuth integrations.
*   **Implementation:** `SqlUserStore.Update`, `SqlTokenStore.ConsumeOnce`
*   **Business Rules:**
    *   **Uniqueness:** User emails and usernames must be unique.
    *   **Sensitive Fields:** Fields like `AuthData`, `Password`, and `Roles` cannot be modified during an update unless the operation is marked as "trusted".
    *   **External Auth Restrictions:**
        *   LDAP users cannot change their `Username` or `Email`.
        *   OAuth users cannot change their `Email` unless the update is trusted.
    *   **Email Verification:** Changing a user's email marks it as unverified, unless the user is an SSO user (who always have `EmailVerified` set to true).
    *   **Guest Deactivation:** Deactivating guests sets their `DeleteAt` timestamp. Magic Link guests have their role changed to `system_user` upon deactivation.

#### 3.2. Access Control Policies
*   **Workflow:** Administrators manage access control policies which are versioned and immutable.
*   **Implementation:** `SqlAccessControlPolicyStore.Save`
*   **Business Rules:**
    *   **Immutability:** Policies are immutable. Saving an existing policy creates a new revision and archives the old one to a history table.
    *   **Type Constraints:** The type of an existing policy cannot be changed.
    *   **Optimization:** If policy data, name, and version are unchanged, the save operation returns the existing policy without creating a new revision.

### 4. Compliance and Auditing

#### 4.1. Compliance Exports
*   **Workflow:** Administrators trigger exports of message data for auditing purposes, filtering by keywords, emails, and dates.
*   **Implementation:** `SqlComplianceStore.ComplianceExport`
*   **Business Rules:**
    *   **Iteration Order:** Exports must iterate through channel posts first, and only proceed to direct messages once the channel post limit is reached or exhausted.
    *   **Filtering:**
        *   Keyword filtering performs a case-insensitive search on the `Posts.Message` column.
        *   Email filtering matches the `Users.Email` column.
    *   **Identification:** Direct messages are identified by checking if `Channels.TeamId` is an empty string.

#### 4.2. Membership History
*   **Workflow:** The system tracks when users join and leave channels for reporting and compliance.
*   **Implementation:** `SqlChannelMemberHistoryStore.LogJoinEvent`, `GetUsersInChannelDuring`
*   **Business Rules:**
    *   **Best Effort Logging:** If a leave event is logged but no matching join event exists, a warning is logged but no error is returned.
    *   **Fallback Logic:** When exporting history for periods before the `ChannelMemberHistory` table existed, the system assumes all current channel members were present during the entire period.
    *   **Activity Calculation:** System posts (types starting with 'system_%') are excluded from channel activity calculations.

### 5. System Operations

#### 5.1. Background Job Processing
*   **Workflow:** The system manages background jobs (e.g., data exports, indexing) with status tracking and concurrency control.
*   **Implementation:** `SqlJobStore.SaveOnce`, `UpdateStatusOptimistically`
*   **Business Rules:**
    *   **Duplicate Prevention:** A job can only be saved via `SaveOnce` if no other job of the same type exists with status 'Pending' or 'InProgress'.
    *   **Optimistic Locking:** Updates must only succeed if the database record's current status matches the expected status.
    *   **Timestamps:** When a job status transitions to 'InProgress', the `StartAt` timestamp is set to the current time.

#### 5.2. Content Flagging and Moderation
*   **Workflow:** Moderators configure reviewer settings for flagged content across teams.
*   **Implementation:** `SqlContentFlaggingStore.SaveReviewerSettings`
*   **Business Rules:**
    *   **Atomicity:** Reviewer settings (common, team settings, team reviewers) must be saved atomically; all updates succeed or fail together.
    *   **Replacement Strategy:** When saving settings, existing data for a specific category is completely deleted before inserting new data (no merging).

## Edge Cases and Error Handling

*   **Soft Deletes:** Many entities (Drafts, Webhooks, Recaps, PropertyValues) utilize soft deletes by setting a `DeleteAt` timestamp rather than physically removing rows. Queries must explicitly filter out these records (e.g., `DeleteAt = 0`).
*   **Transaction Rollbacks:** Complex operations (e.g., saving reviewer settings, creating sidebar categories) use transactions with deferred finalization to ensure atomicity. If any part fails, the entire transaction is rolled back.
*   **Constraint Violations:** The store checks for specific database constraint violations (e.g., unique email/username) and returns specific business logic errors rather than raw SQL errors.
*   **Data Fallbacks:** In `ChannelMemberHistoryStore`, if historical data is missing, the system falls back to the `ChannelMembers` table to synthesize presence data, ensuring exports do not fail due to schema evolution.


---

## Summary

# Use Cases Documentation: `server/channels/store/sqlstore`
