# Interfaces: e2e-tests/playwright/lib/src/ui/pages

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/ui/pages`

---

# Interfaces Documentation: `e2e-tests/playwright/lib/src/ui/pages`

## Overview
This module provides a **Page Object Model (POM)** interface for End-to-End (E2E) testing using Playwright. It acts as an abstraction layer between test scripts and the application's User Interface (UI), defining a structured API for browser automation, navigation, and component interaction.

The module does not define backend REST/GraphQL APIs, WebSocket protocols, or external service integrations. Instead, its "interfaces" are the public methods of its Page Object classes, which integrate with the **Playwright runtime** (`@playwright/test`) to control the browser and interact with the DOM.

## Public Page Object APIs
The following classes define the primary interfaces exposed by this module for test consumption.

### `ChannelsPage`
**File:** `channels.ts`
**Purpose:** Orchestrates interactions for the main application interface, including navigation, messaging, and modal management.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates to a specific team and/or channel URL. Constructs path based on channel vs. direct message. | `Promise<string>` | HTTP (Navigation) |
| `gotoMessage` | Forces navigation to the `/messages` route for group message slugs. | `Promise<string>` | HTTP (Navigation) |
| `postMessage` | Delegates to the center view to post a message, optionally attaching files. | `Promise<void>` | DOM |
| `replyToLastPost` | Opens reply thread, posts a reply, and waits for the message to appear in the right sidebar. | `Promise<Object>` | DOM |
| `openTeamSettings` | Opens the Team Settings modal via the team menu. | `Promise<TeamSettingsModal>` | DOM |
| `openChannelSettings` | Opens the Channel Settings modal. | `Promise<ChannelSettingsModal>` | DOM |
| `openSettings` | Opens the global user settings modal. | `Promise<SettingsModal>` | DOM |
| `openNewChannelModal` | Opens the 'Create new channel' modal. | `Promise<NewChannelModal>` | DOM |
| `openBrowseChannelsModal` | Opens the 'Browse Channels' modal. | `Promise<BrowseChannelsModal>` | DOM |
| `openCreateTeamForm` | Opens the Create Team form. | `Promise<CreateTeamForm>` | DOM |
| `newChannel` | Helper to open new channel modal, fill name, select type (public/private), and create. | `Promise<void>` | DOM |
| `getLastPost` | Retrieves the last post object from the center view. | `Promise<ChannelsPost>` | None |
| `getInvitePeopleModal` | Instantiates the InvitePeopleModal component. | `InvitePeopleModal` | State |
| `toBeVisible` | Verifies the main center view is visible. | `Promise<void>` | DOM |

### `SignupPage`
**File:** `signup.ts`
**Purpose:** Encapsulates selectors and actions for the user registration workflow.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates the browser to the signup URL endpoint. | `Promise<void>` | HTTP (Navigation) |
| `create` | Automates form filling (user details, terms) and clicks create button. | `Promise<void>` | DOM |
| `toBeVisible` | Asserts title and input fields are visible. | `Promise<void>` | DOM |

### `SystemConsolePage`
**File:** `system_console.ts`
**Purpose:** Provides an abstraction for the System Console UI, aggregating sub-section components.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates the browser to the `/admin_console` route. | `Promise<void>` | HTTP (Navigation) |
| `toBeVisible` | Waits for network idle and verifies navbar/sidebar visibility. | `Promise<void>` | DOM |

### `ScheduledPostsPage`
**File:** `scheduled_posts.ts`
**Purpose:** Models the UI for managing scheduled messages.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates to the scheduled posts page for a specific team. | `Promise<void>` | HTTP (Navigation) |
| `rescheduleMessage` | Executes workflow to hover, click reschedule, and interact with modal. | `Promise<void>` | DOM |
| `getLastPost` | Locates the last scheduled post. | `Promise<components.ScheduledPost>` | DOM |
| `getBadgeCountOnTab` | Retrieves the text content of the scheduled posts badge. | `Promise<string \| null>` | DOM |

### `DraftsPage`
**File:** `drafts.ts`
**Purpose:** Abstraction layer for the user-specific Drafts UI.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates to the drafts page for a specific team. | `Promise<void>` | HTTP (Navigation) |
| `toBeVisible` | Asserts URL contains 'drafts' and Drafts tab is selected. | `Promise<void>` | DOM |
| `getLastPost` | Locates the last draft post. | `Promise<components.DraftPost>` | DOM |

### `ThreadsPage`
**File:** `threads.ts`
**Purpose:** Interface for interacting with the threads view.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates to the threads page for a specific team. | `Promise<void>` | HTTP (Navigation) |
| `toBeVisible` | Asserts the threads list container is visible. | `Promise<void>` | DOM |
| `getLastPost` | Retrieves the last post in the RHS view. | `Promise<ChannelsPost>` | DOM |

### `ContentReviewPage`
**File:** `content_review_dm.ts`
**Purpose:** Encapsulates logic for the Data Spillage/Content Review feature.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `setReportCardByPostID` | Sets internal report card locator based on Post ID. | `void` | State |
| `openViewDetails` | Clicks 'View Details' on the set report card. | `Promise<void>` | DOM |
| `clickKeepMessage` | Clicks 'Keep message' and waits for confirmation modal. | `Promise<void>` | DOM |
| `clickRemoveMessage` | Clicks 'Remove message' and waits for confirmation modal. | `Promise<void>` | DOM |
| `confirmRemove` | Clicks confirmation button to remove message. | `Promise<void>` | DOM |
| `confirmKeep` | Clicks confirmation button to keep message. | `Promise<void>` | DOM |

### `ResetPasswordPage`
**File:** `reset_password.ts`
**Purpose:** Structured interaction with the password reset UI.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates to the `/reset_password` endpoint. | `Promise<void>` | HTTP (Navigation) |
| `reset` | Fills email input and clicks reset button, waiting for navigation. | `Promise<void>` | HTTP / DOM |

### `LandingLoginPage`
**File:** `landing_login.ts`
**Purpose:** Models the landing/login screen with device context awareness.

| Method | Signature / Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `goto` | Navigates to the login landing URL. | `Promise<void>` | HTTP (Navigation) |
| `toBeVisible` | Asserts correct view buttons are visible based on mobile context. | `Promise<void>` | DOM |

## Routing & Navigation Protocols
The module explicitly defines navigation paths used to interact with the application under test. These are string literals or constructed paths passed to the Playwright `page.goto` (or equivalent) method.

*   **Channels:** `/channels` (standard), `/messages` (group messages).
*   **System Console:** `/admin_console`.
*   **Authentication:** `/reset_password`, Login Landing URL.
*   **Team Views:** `scheduled_posts`, `drafts`, `threads` (relative to team context).

## Internal Component Integration
The module integrates with internal UI components to compose complex page objects.

*   **Dependency:** `@/ui/components`
*   **Pattern:** Composition / Facade.
*   **Examples:**
    *   `ChannelsPage` composes `GlobalHeader`, `Sidebars`, `SettingsModal`, `TeamSettingsModal`, etc.
    *   `SystemConsolePage` composes `Navbar`, `Sidebar`, and various section components (e.g., `Users`, `Localization`).
    *   `SignupPage` composes `MainHeader` and `Footer`.

## External Dependencies & Protocols
The module relies on the following external libraries to implement its interface:

*   **@playwright/test:** Provides the core `Page`, `Locator`, and `expect` APIs used for all browser interactions and assertions.
*   **async-wait-until:** Used in `channels.ts` for polling conditions (e.g., waiting for a reply to appear).

## Error Handling Strategy
The module utilizes specific protocols for verifying interface state and handling errors:
*   **Assertions:** Uses Playwright's `expect` for visibility checks and attribute validation across all pages.
*   **Polling:** Uses `waitUntil` from `async-wait-until` (specifically in `ChannelsPage`) to handle dynamic content loading.
*   **Explicit Validation:** `ContentReviewPage` uses explicit error throwing in `ensureReportCardSet` if internal state is invalid before proceeding with actions.

## Module Aggregation
**File:** `index.ts`
*   **Pattern:** Barrel Pattern.
*   **Interface:** Exports a `pages` object mapping string keys to Page Object classes, alongside named exports for every class in the module. This serves as the single entry point for accessing the module's interfaces.


---

## Summary

# Interfaces Documentation: `e2e-tests/playwright/lib/src/ui/pages`
