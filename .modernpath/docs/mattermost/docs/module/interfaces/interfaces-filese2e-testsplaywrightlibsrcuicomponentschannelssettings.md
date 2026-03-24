# Interfaces: e2e-tests/playwright/lib/src/ui/components/channels/settings

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/ui/components/channels/settings`

---

# Interfaces Documentation: `e2e-tests/playwright/lib/src/ui/components/channels/settings`

## Overview
This module provides a **Test Automation API** using the Page Object Model (POM) pattern. It defines a set of interfaces for interacting with and validating the state of a "Settings" user interface within an end-to-end (E2E) testing environment. The module abstracts low-level DOM manipulation (via Playwright) into high-level methods that simulate user interactions such as clicking buttons, expanding sections, and verifying visibility.

**Note:** This module does not define REST APIs, WebSocket protocols, or backend service integrations. Its "integration points" are the browser DOM and the Playwright testing framework.

---

## Component Interfaces

The module exposes several classes that act as interfaces to specific UI panels. These classes define the contract by which test scripts interact with the application's settings.

### 1. `SettingsModal` (`settings_modal.ts`)
**Role:** Facade/Aggregator
**Purpose:** Serves as the primary entry point for interacting with the settings modal. It manages navigation between different settings categories and instantiates the specific sub-components.

**Public Interface:**

| Method | Returns | Purpose | Side Effects |
| :--- | :--- | :--- | :--- |
| `toBeVisible()` | `Promise<void>` | Asserts the modal container is visible. | DOM assertion. |
| `getContainerId()` | `Promise<string \| null>` | Retrieves the `id` attribute of the modal container. | None. |
| `openNotificationsTab()` | `Promise<NotificationsSettings>` | Clicks the notifications tab and returns the component instance. | DOM interaction (click). |
| `openDisplayTab()` | `Promise<DisplaySettings>` | Clicks the display tab and returns the component instance. | DOM interaction (click). |
| `openSidebarTab()` | `Promise<SidebarSettings>` | Clicks the sidebar tab and returns the component instance. | DOM interaction (click). |
| `openAdvancedTab()` | `Promise<AdvancedSettings>` | Clicks the advanced tab and returns the component instance. | DOM interaction (click). |
| `close()` | `Promise<void>` | Clicks the close button and asserts the modal is hidden. | DOM interaction (click). |

### 2. `DisplaySettings` (`display_settings.ts`)
**Role:** UI Component Handler
**Purpose:** Manages interactions with the "Display Settings" panel, specifically handling collapsible sections.

**Public Interface:**

| Method | Returns | Purpose | Side Effects |
| :--- | :--- | :--- | :--- |
| `toBeVisible()` | `Promise<void>` | Asserts the display settings container is visible. | DOM assertion. |
| `expandSection(section)` | `Promise<void>` | Clicks a section title to expand it and verifies success. | DOM interaction (click). |
| `verifySectionIsExpanded(section)` | `Promise<void>` | Asserts a section is expanded based on CSS visibility logic. | DOM assertion. |

### 3. `NotificationsSettings` (`notifications_settings.ts`)
**Role:** UI Component Handler
**Purpose:** Manages interactions with the "Notifications Settings" panel, including keyword configuration and section expansion.

**Public Interface:**

| Method | Returns | Purpose | Side Effects |
| :--- | :--- | :--- | :--- |
| `toBeVisible()` | `Promise<void>` | Asserts the notifications settings container is visible. | DOM assertion. |
| `expandSection(section)` | `Promise<void>` | Clicks a section header to expand it (e.g., 'keysWithHighlight'). | DOM interaction (click). |
| `verifySectionIsExpanded(section)` | `Promise<void>` | Asserts a section is expanded by checking edit button visibility. | DOM assertion. |
| `getKeywordsInput()` | `Promise<Locator>` | Returns the locator for the keywords input field. | None. |
| `save()` | `Promise<void>` | Clicks the 'Save' button. | DOM interaction (click). |

### 4. `SidebarSettings` (`sidebar_settings.ts`)
**Role:** UI Component Handler
**Purpose:** Provides basic interaction capabilities for the "Sidebar Settings" panel.

**Public Interface:**

| Method | Returns | Purpose | Side Effects |
| :--- | :--- | :--- | :--- |
| `toBeVisible()` | `Promise<void>` | Asserts the sidebar settings container is visible. | DOM assertion. |

### 5. `AdvancedSettings` (`advanced_settings.ts`)
**Role:** UI Component Handler
**Purpose:** Provides basic interaction capabilities for the "Advanced Settings" panel.

**Public Interface:**

| Method | Returns | Purpose | Side Effects |
| :--- | :--- | :--- | :--- |
| `toBeVisible()` | `Promise<void>` | Asserts the advanced settings container is visible. | DOM assertion. |

---

## Data Types & Contracts

The module defines TypeScript types that act as data contracts for valid inputs to the interface methods.

### `DisplaySettingsSection`
*   **Type:** Union Type
*   **Definition:** Represents all possible settings sections available in the Display Settings (e.g., `'theme'`, `'clockDisplay'`, `'language'`).
*   **Usage:** Used as an argument for `expandSection` and `verifySectionIsExpanded` in `DisplaySettings`.

### `NotificationSettingsSection`
*   **Type:** Union Type
*   **Definition:** Represents specific sections available for expansion in Notification Settings (`'keysWithHighlight'` | `'keysWithNotification'`).
*   **Usage:** Used as an argument for `expandSection` and `verifySectionIsExpanded` in `NotificationsSettings`.

---

## Integration & Dependencies

### External Integration
The module integrates exclusively with the **Playwright Testing Framework**.

*   **Dependency:** `@playwright/test`
*   **Runtime Dependencies:**
    *   `Locator`: Used to define and find elements on the page.
    *   `expect`: Used for assertions and visibility checks.

### Internal Integration (Composition)
The module uses a hierarchical composition pattern where the `SettingsModal` integrates the specific settings components.

*   **`settings_modal.ts`** acts as the parent/orchestrator.
*   **Dependencies:**
    *   `./advanced_settings` (Instantiates `AdvancedSettings`)
    *   `./display_settings` (Instantiates `DisplaySettings`)
    *   `./notifications_settings` (Instantiates `NotificationsSettings`)
    *   `./sidebar_settings` (Instantiates `SidebarSettings`)

---

## Interaction Protocols

### DOM State Validation Protocol
The module defines specific protocols for determining UI state based on DOM attributes:

1.  **Expansion Logic (Display Settings):**
    *   A section is considered **expanded** if the element with class `.section-min` (containing the title) is **not visible**, and the element with class `.section-max` (containing the title) **is visible**.

2.  **Expansion Logic (Notifications Settings):**
    *   A section is considered **expanded** if the "edit" button is hidden and descriptive help text is visible.

### Initialization Protocol
All components follow a constructor protocol requiring a `container` (Locator) to be passed in. All child locators (buttons, inputs, titles) are then resolved relative to this root container, ensuring scope isolation.


---

## Summary

# Interfaces Documentation: `e2e-tests/playwright/lib/src/ui/components/channels/settings`
