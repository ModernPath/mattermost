# Use Cases: e2e-tests/playwright/lib/src/ui/pages

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/playwright/lib/src/ui/pages`

---

# Use Cases Documentation: `e2e-tests/playwright/lib/src/ui/pages`

## Overview
This module provides the Page Object Model (POM) layer for the application's End-to-End (E2E) test suite. It defines the workflows and business processes exposed through the user interface, allowing automated tests to simulate user interactions across the platform.

The module covers primary business flows including team collaboration (channels, threads, drafts), account management (signup, password reset), administrative configuration (system console), and content moderation (data spillage review).

**User Roles and Personas:** Not explicitly defined in code. The module interacts with UI elements accessible to various user types (e.g., System Console implies Admin access, Content Review implies Reviewer access), but no specific role-based access control logic is implemented within these page objects.

---

## Key User Journeys and Workflows

### 1. Team Collaboration and Messaging
**Primary Page:** `channels.ts` (`ChannelsPage`)

This workflow encompasses the core interactions a user performs within a team environment.

*   **Navigation:**
    *   Users can navigate to specific teams and channels.
    *   **Business Rule:** Group message slugs utilize the `/messages` route prefix, while standard channels use `/channels`.
    *   *Key Functions:* `goto`, `gotoMessage`
*   **Communication:**
    *   Users can post messages to the center view, optionally attaching files.
    *   Users can reply to the last post in a thread.
    *   **Business Rule:** Reply interactions occur specifically within the right sidebar (Thread view).
    *   *Key Functions:* `postMessage`, `replyToLastPost`
*   **Channel Management:**
    *   Users can create new channels.
    *   **Business Rule:** Channel creation requires selecting a type: 'P' for Private or defaulting to Public.
    *   *Key Functions:* `newChannel`, `openNewChannelModal`, `openChannelSettings`
*   **Team and User Settings:**
    *   Users can access Team Settings, Channel Settings, and Global User Settings.
    *   Users can manage their profile and account menu.
    *   *Key Functions:* `openTeamSettings`, `openChannelSettings`, `openSettings`, `openUserAccountMenu`, `openProfileModal`

### 2. Content Review (Data Spillage)
**Primary Page:** `content_review_dm.ts` (`ContentReviewPage`)

This workflow handles the review and moderation of flagged content.

*   **Workflow Steps:**
    1.  **Target Identification:** The user must identify a specific report by Post ID before actions can be taken.
    2.  **Verification:** The user views details to verify status, reason, user, team, channel, and message content.
    3.  **Action:** The user decides to "Keep" or "Remove" the message.
    4.  **Confirmation:** A confirmation modal is triggered where the user may enter a comment and finalize the decision.

*   **Business Rules:**
    *   A report card must be explicitly set by Post ID (`setReportCardByPostID`) before performing actions like viewing details or verifying status.
    *   Reviewing a flagged message requires a confirmation step via a modal before the action is finalized.
*   *Key Functions:* `setReportCardByPostID`, `openViewDetails`, `clickKeepMessage`, `clickRemoveMessage`, `confirmKeep`, `confirmRemove`, `enterConfirmationComment`

### 3. Scheduled Message Management
**Primary Page:** `scheduled_posts.ts` (`ScheduledPostsPage`)

This workflow allows users to manage messages scheduled for future delivery.

*   **Viewing Scheduled Posts:**
    *   Users navigate to the Scheduled Posts view to see a list of messages.
    *   Users can verify the count of scheduled posts via a badge on the tab.
*   **Modifying Schedule:**
    *   Users can reschedule a specific message.
    *   **Workflow:** The interaction involves hovering over a post, clicking the reschedule button, and interacting with the scheduling modal to update the time.
*   *Key Functions:* `goto`, `getBadgeCountOnTab`, `rescheduleMessage`

### 4. Draft Management
**Primary Page:** `drafts.ts` (`DraftsPage`)

This workflow provides access to saved but unsent messages.

*   **Viewing Drafts:**
    *   Users navigate to the Drafts view.
    *   Users can verify the number of drafts via a badge count.
    *   Users can retrieve the last draft post for interaction.
*   *Key Functions:* `goto`, `toBeVisible`, `getBadgeCountOnTab`, `getLastPost`

### 5. Thread Navigation
**Primary Page:** `threads.ts` (`ThreadsPage`)

This workflow focuses on viewing and managing threaded conversations.

*   **Viewing Threads:**
    *   Users navigate to the Threads view.
*   **Selection State:**
    *   The system distinguishes between a state where a thread is selected and where no thread is selected (empty state).
*   *Key Functions:* `goto`, `toHaveThreadSelected`, `toNotHaveThreadSelected`

### 6. Account Registration
**Primary Page:** `signup.ts` (`SignupPage`)

This workflow handles the creation of a new user account.

*   **Registration Process:**
    *   Users navigate to the signup page.
    *   Users fill in the registration form (Email, Username, Password).
    *   Users accept terms and click the create button.
*   *Key Functions:* `goto`, `create`

### 7. Password Reset
**Primary Page:** `reset_password.ts` (`ResetPasswordPage`)

This workflow allows users to initiate a password reset.

*   **Reset Request:**
    *   Users navigate to the reset password page.
    *   Users enter their email address and submit the form.
    *   The system waits for a navigation event to indicate the request was processed.
*   *Key Functions:* `goto`, `reset`

### 8. Application Landing
**Primary Page:** `landing_login.ts` (`LandingLoginPage`)

This workflow manages the entry point to the application, directing users based on their device context.

*   **Device Context Handling:**
    *   **Business Rule:** On mobile devices, the "View in App" button must be visible. On desktop, the "View in Desktop App" button must be visible.
    *   **Business Rule:** The "View in Browser" option must always be visible regardless of device type.
*   *Key Functions:* `goto`, `toBeVisible`

### 9. System Administration
**Primary Page:** `system_console.ts` (`SystemConsolePage`)

This workflow provides access to the application's administrative backend.

*   **Accessing Console:**
    *   Users navigate to the `/admin_console` route.
    *   The system waits for the network to reach an idle state and verifies the navbar and sidebar are visible.
*   *Note:* This page aggregates sub-components for specific sections (User Management, Site Configuration, Reporting, etc.), but the primary workflow defined in this file is navigation and stability verification.
*   *Key Functions:* `goto`, `toBeVisible`

---

## Common Usage Patterns

*   **Page Object Model (POM):** All files in this module follow the POM pattern, encapsulating UI locators and interaction logic within classes (e.g., `ChannelsPage`, `SignupPage`).
*   **Verification via Assertions:** Workflows consistently utilize `expect` assertions to verify visibility, text content, and URL parameters before proceeding with actions.
*   **Asynchronous Waiting:** Workflows rely on `waitUntil` (from `async-wait-until`) or Playwright's auto-waiting mechanisms to handle dynamic content loading, particularly for message updates and modal appearances.
*   **Component Composition:** Complex pages (like `ChannelsPage`) compose child components (e.g., `InvitePeopleModal`, `TeamSettingsModal`) to delegate specific interaction logic.

## Error Handling and Edge Cases

*   **Content Review State Validation:** The `ContentReviewPage` explicitly throws an error if an action is attempted without first setting the target report card (`ensureReportCardSet`).
*   **Navigation Stability:** Several workflows (e.g., `SystemConsolePage`, `ResetPasswordPage`) include explicit waits for "network idle" or navigation events to ensure the page is fully loaded before interaction.
*   **Dynamic UI Context:** The `LandingLoginPage` adapts its visibility assertions based on an `isMobile` flag, handling the edge case of differing UI layouts between device types.


---

## Summary

# Use Cases Documentation: `e2e-tests/playwright/lib/src/ui/pages`
