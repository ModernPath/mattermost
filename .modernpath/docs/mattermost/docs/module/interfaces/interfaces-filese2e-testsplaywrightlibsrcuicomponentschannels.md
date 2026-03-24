# Interfaces: e2e-tests/playwright/lib/src/ui/components/channels

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/ui/components/channels`

---

This documentation describes the programmatic interfaces provided by the `e2e-tests/playwright/lib/src/ui/components/channels` module. These interfaces consist of **Page Object Models (POMs)** that act as the integration layer between E2E test scripts and the Mattermost Channels user interface.

## Overview
The module provides a structured API to interact with the Channels subsystem. It encapsulates DOM locators, UI state assertions, and complex workflows (like message scheduling and team configuration) into reusable TypeScript classes.

## Primary Component Interfaces

### Channels Center View (`center_view.ts`)
The main interface for the central message area. It orchestrates interactions between the header, post list, and input areas.
- **Key Methods:**
    - `postMessage(message: string, files?: string[])`: High-level API to send a message with optional attachments.
    - `getPostById(id: string)`: Returns a `ChannelsPost` interface for a specific message.
    - `getLastPost()` / `getFirstPost()`: Accessors for post-specific interfaces.
    - `assertChannelBanner(...)`: Validates banner visibility, text content, and background color (RGB).

### Post Interaction Interface (`post.ts`, `post_create.ts`, `post_edit.ts`)
Interfaces for creating, viewing, and modifying messages.
- **`ChannelsPost`**:
    - `getId()`: Extracts the unique post ID from the DOM.
    - `reply()`: Triggers the reply workflow.
    - `remove()`: Removes a deleted message placeholder.
- **`ChannelsPostCreate`**:
    - `writeMessage(text: string)`: Fills the input buffer.
    - `sendMessage()`: Dispatches the current input.
    - `openPriorityMenu()`: Accesses the `MessagePriority` interface.
- **`ChannelsPostEdit`**:
    - `addFiles(files: string[])`: Interfaces with the file system to upload assets.
    - `save()`: Persists edits.

### Sidebar Interfaces (`sidebar_left.ts`, `sidebar_right.ts`)
Interfaces for navigation and thread management.
- **`ChannelsSidebarLeft`**:
    - `goToItem(name: string)`: Navigates to a channel or DM by name.
    - `toggleUnreadsFilter()`: Filters the sidebar to show only unread items.
- **`ChannelsSidebarRight` (RHS)**:
    - `close()`: Dismisses the RHS.
    - `restorePreviousPostVersion()`: Reverts an edited post to a previous state.

## Modal & Dialog Interfaces

These interfaces handle multi-step workflows and confirmation prompts.

| Class | Purpose | Key Integration Points |
| :--- | :--- | :--- |
| `ScheduleMessageModal` | Scheduling future messages | Date arithmetic (Pacific Time), ordinal suffix calculation (`st`, `nd`, `rd`, `th`). |
| `InvitePeopleModal` | Adding users to teams/channels | Integrates with `react-select` listboxes for email entry. |
| `CreateTeamForm` | Team creation wizard | Multi-step form handling (Display Name -> URL). |
| `FlagPostConfirmationDialog` | Content moderation | Input for quarantine reasons and comments. |
| `GenericConfirmModal` | Universal confirmation | Standardized `confirm()` and `cancel()` methods for system-wide prompts. |

## Settings & Configuration Interfaces

### Team Settings (`team_settings/`)
- **`TeamSettingsModal`**: Parent interface for team configuration.
- **`InfoSettings`**: API for updating team name, description, and icon (file upload).
- **`AccessSettings`**: API for managing "Allowed Domains" and "Open Invite" toggles.

### Channel Settings (`channel_settings/`)
- **`ConfigurationSettings`**: 
    - `enableChannelBanner()` / `disableChannelBanner()`: Toggles UI features.
    - `setChannelBannerTextColor(color: string)`: Sets background hex codes (strips `#`).
    - `enableChannelAutotranslation()`: Toggles translation services.

## Integration Points & Protocols

### External Service Integrations
- **GIPHY Integration** (`emoji_gif_picker.ts`): 
    - `searchGif(name: string)`: Interfaces with the GIF search input.
    - `getNthGif(n: number)`: Retrieves metadata (src URL, alt text) from external GIF providers.

### File System Integration
- **File Uploads** (`post_create.ts`, `post_edit.ts`, `info_settings.ts`):
    - Utilizes `node:path` and internal `@/file` utilities to map local asset paths to the browser's file chooser event.
    - **Protocol:** Listens for the `filechooser` event and sets files via Playwright's `setFiles` API.

### Time & Localization
- **Pacific Time (UTC-07:00)**: Used in `ScheduledDraftModal` for calculating target dates relative to the current system time.
- **Ordinal Suffix Logic**: Internal helper functions in `scheduled_post_modal.ts` format day numbers (e.g., `11` -> `11th`, `21` -> `21st`) to match UI locators.

## Data Structures

### Post Metadata
- **Post ID**: Retrieved as a string from the `id` attribute of post containers.
- **File Preview State**: `ChannelsPostCreate` polls the UI until the count of preview elements matches the count of uploaded files.

### Modal State
- **Visibility Assertions**: All interfaces implement `toBeVisible()` or `notToBeVisible()` using Playwright's `expect(locator).toBeVisible()` protocol.


---

## Summary

This documentation describes the programmatic interfaces provided by the `e2e-tests/playwright/lib/src/ui/components/channels` module. These interfaces consist of **Page Object Models (POMs)** that act as the integration layer between E2E test scripts and the Mattermost Channels user interface.
