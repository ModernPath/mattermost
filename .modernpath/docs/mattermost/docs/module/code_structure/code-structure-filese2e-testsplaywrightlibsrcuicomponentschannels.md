# Code Structure: e2e-tests/playwright/lib/src/ui/components/channels

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/ui/components/channels`

---

# Code Structure Documentation: Channels UI Components

## Overview
The `e2e-tests/playwright/lib/src/ui/components/channels` module is a core part of the E2E testing subsystem, providing a structured **Page Object Model (POM)** for the "Channels" (messaging) portion of the application. The module is organized hierarchically, using **Composition** to build complex views from smaller, reusable UI components.

## Directory Structure
The module is organized into a root directory for primary channel components and sub-directories for specific settings contexts.

- **`channels/`**: Contains the primary view orchestrators and shared components.
    - `center_view.ts`: Orchestrator for the main message list and header.
    - `sidebar_left.ts`: Manages navigation, channel lists, and filters.
    - `sidebar_right.ts`: Orchestrator for thread details, drafts, and scheduled posts.
    - `post.ts`, `post_create.ts`, `post_edit.ts`: Core messaging components.
    - `*_modal.ts`: Various modal dialogs (e.g., `new_channel_modal.ts`, `invite_people_modal.ts`).
- **`channels/channel_settings/`**: Components specific to channel configuration.
    - `channel_settings_modal.ts`: Parent orchestrator for channel settings.
    - `info_settings.ts`, `configuration_settings.ts`: Tab-specific logic.
- **`channels/team_settings/`**: Components specific to team management.
    - `team_settings_modal.ts`: Parent orchestrator for team settings.
    - `access_settings.ts`, `info_settings.ts`: Tab-specific logic.

## Technical Architecture & Patterns

### Page Object Model (POM)
Every file in this module exports a TypeScript class representing a UI component. These classes encapsulate:
1.  **Locators**: Private or public properties defining how to find elements (e.g., `this.container.locator('.post-content')`).
2.  **State Assertions**: Methods like `toBeVisible()` or `toContainText()` that wrap Playwright’s `expect` API.
3.  **Actions**: Asynchronous methods for user interactions (e.g., `postMessage()`, `clickInvitePeople()`).

### Composition Pattern
High-level "View" classes act as containers that instantiate child components in their constructors.

| Parent Component | Child Components Instantiated |
| :--- | :--- |
| `ChannelsCenterView` | `ChannelsHeader`, `ChannelsPostCreate`, `ChannelsPostEdit`, `ChannelsPost`, `ScheduledPostIndicator`, `FlagPostConfirmationDialog` |
| `ChannelsSidebarRight` | `ChannelsPostCreate`, `ChannelsPostEdit`, `ChannelsPost`, `ScheduledPostIndicator` |
| `ChannelsPost` | `PostMenu`, `ThreadFooter` |
| `ProfileModal` | `ProfileSettingsTab`, `SecurityTab` |
| `ChannelSettingsModal` | `InfoSettings`, `ConfigurationSettings` |
| `TeamSettingsModal` | `InfoSettings`, `AccessSettings` |

### Mermaid Component Relationship
```mermaid
graph TD
    CenterView[ChannelsCenterView] --> Header[ChannelsHeader]
    CenterView --> PostCreate[ChannelsPostCreate]
    CenterView --> Post[ChannelsPost]
    
    SidebarRight[ChannelsSidebarRight] --> PostCreate
    SidebarRight --> Post
    SidebarRight --> SchedInd[ScheduledPostIndicator]
    
    Post --> PostMenu[PostMenu]
    Post --> ThreadFooter[ThreadFooter]
    
    PostMenu --> PostDotMenu[PostDotMenu]
    PostMenu --> PostReminderMenu[PostReminderMenu]
    
    ChannelSettings[ChannelSettingsModal] --> ChanInfo[InfoSettings]
    ChannelSettings --> ChanConfig[ConfigurationSettings]
```

## Key Components and Responsibilities

### View Orchestrators
- **`ChannelsCenterView`**: Manages the central interaction area, including retrieving posts by ID or index, asserting channel banners, and delegating message creation.
- **`ChannelsSidebarLeft`**: Handles navigation to channels, DMs, and drafts, and manages the unread filter state.
- **`ChannelsSidebarRight` (RHS)**: Manages thread-specific views, version history restoration, and closing the sidebar.

### Messaging Components
- **`ChannelsPost`**: Represents a single message in a list. It provides methods to hover, reply, and extract the Post ID from the DOM.
- **`ChannelsPostCreate`**: Handles the message input area. It includes logic for file uploads (via `node:path`), emoji picker triggers, and priority menu interactions.
- **`ChannelsPostEdit`**: Specialized input for modifying existing posts, including file removal and integration with `DeletePostConfirmationDialog`.

### Modals and Dialogs
The module contains numerous modal-specific classes (e.g., `ScheduleMessageModal`, `GenericConfirmModal`). These typically follow a pattern of:
1.  Waiting for the container to be visible.
2.  Performing form actions (filling inputs, selecting dates).
3.  Clicking a "Confirm" or "Cancel" button and waiting for the modal to disappear.

## Dependency Graph

### External Dependencies
- **`@playwright/test`**: Primary library for `Locator`, `Page`, and `expect`.
- **`node:path`**: Used in `post_create.ts` and `post_edit.ts` for handling file attachment paths.

### Internal Dependencies
- **`@/util`**: Used for `waitUntil` polling logic (e.g., in `ChannelsCenterView` and `ChannelsPostCreate`).
- **`@/file`**: Utility for mapping asset paths during file uploads.
- **`@/test_action`**: Used for complex interaction sequences.
- **Local Peer Imports**: Extensive use of relative imports (e.g., `./post`, `./header`) to support the composition pattern.

## Code Patterns and Architectural Decisions

- **Locator Strategy**: Classes primarily use `this.container.locator()` to scope searches to a specific parent element, preventing collisions between identical UI elements in different views (e.g., Post Create in Center View vs. RHS).
- **Date/Time Handling**: `ScheduledDraftModal` and `ScheduleMessageModal` contain internal logic for Pacific Time (UTC-07:00) calculations and ordinal suffix generation (e.g., `getDaySuffix`).
- **Wait Strategies**: The module favors explicit visibility checks (`toBeVisible`) and polling (`waitUntilLastPostContains`) over hard sleeps to ensure test stability.
- **Error Handling**: Most components rely on Playwright's internal assertion failures. However, some components like `EmojiGifPicker` throw explicit errors if required image attributes (`src`, `alt`) are missing.
- **Naming Conventions**: Filenames use `snake_case` (e.g., `sidebar_right.ts`), while exported classes use `PascalCase` (e.g., `ChannelsSidebarRight`).


---

## Summary

# Code Structure Documentation: Channels UI Components
