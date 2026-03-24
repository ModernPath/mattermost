# Code Structure: e2e-tests/playwright/lib/src/ui/components/channels/settings

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/ui/components/channels/settings`

---

# Code Structure Documentation: `e2e-tests/playwright/lib/src/ui/components/channels/settings`

## Module Overview
This module implements a hierarchical **Page Object Model (POM)** structure for a Playwright-based End-to-End (E2E) test suite. It is designed to abstract interactions with a tabbed "Settings" user interface.

The architecture follows a composition pattern where a parent component (`settings_modal.ts`) manages navigation and visibility, while delegating specific interactions to child components representing individual settings tabs (Display, Sidebar, Notifications, Advanced).

## Directory Structure
The module consists of 5 TypeScript files located in `e2e-tests/playwright/lib/src/ui/components/channels/settings/`.

| File Name | Lines of Code | Complexity | Primary Role |
| :--- | :--- | :--- | :--- |
| `settings_modal.ts` | 96 | Low | Parent container/orchestrator for the settings modal. |
| `display_settings.ts` | 100 | Medium | POM for the Display Settings tab; handles collapsible sections. |
| `notifications_settings.ts` | 85 | Low | POM for the Notifications Settings tab; handles keyword inputs. |
| `advanced_settings.ts` | 38 | Low | POM for the Advanced Settings tab. |
| `sidebar_settings.ts` | 31 | Low | POM for the Sidebar Settings tab. |

## Architectural Patterns

### Page Object Model (POM)
Every file in this module adheres to the **Page Object Model** pattern.
*   **Encapsulation:** UI locators and interaction logic are encapsulated within classes.
*   **Abstraction:** Complex DOM interactions (like expanding a section or switching tabs) are exposed as simple methods (e.g., `expandSection`, `openDisplayTab`).

### Hierarchical Composition
The module is organized hierarchically:
1.  **Root:** `SettingsModal` class acts as the entry point.
2.  **Sub-components:** The `SettingsModal` imports and instantiates the other four classes (`DisplaySettings`, `SidebarSettings`, `NotificationsSettings`, `AdvancedSettings`) to handle specific tabs.

### Constructor Injection
All classes follow a consistent initialization pattern where a root `Locator` is passed into the `constructor`. This allows the components to be scoped to specific DOM elements rather than the entire page.

```typescript
// Pattern visible in all classes
constructor(rootLocator: Locator) {
    this.container = rootLocator;
    // Define child locators relative to this.container
}
```

## Dependency Graph

The module relies on the external `@playwright/test` library for assertions and locator creation. Internally, `settings_modal.ts` aggregates the other four files.

```mermaid
graph TD
    subgraph "External Dependencies"
        PW["@playwright/test"]
    end

    subgraph "Module: settings"
        SM["settings_modal.ts"]
        DS["display_settings.ts"]
        SS["sidebar_settings.ts"]
        NS["notifications_settings.ts"]
        AS["advanced_settings.ts"]
    end

    SM --> DS
    SM --> SS
    SM --> NS
    SM --> AS
    
    DS --> PW
    SS --> PW
    NS --> PW
    AS --> PW
    SM --> PW
```

## Key Components & Responsibilities

### 1. `SettingsModal` (settings_modal.ts)
*   **Type:** Class
*   **Responsibilities:** Serves as the main container for the settings UI. Manages tab switching and modal lifecycle (open/close).
*   **Key Methods:**
    *   `openNotificationsTab()`: Switches context and returns a `NotificationsSettings` object.
    *   `openDisplayTab()`: Switches context and returns a `DisplaySettings` object.
    *   `openSidebarTab()`: Switches context and returns a `SidebarSettings` object.
    *   `openAdvancedTab()`: Switches context and returns an `AdvancedSettings` object.
    *   `close()`: Closes the modal.
    *   `getContainerId()`: Retrieves the ID attribute of the modal container.

### 2. `DisplaySettings` (display_settings.ts)
*   **Type:** Class
*   **Responsibilities:** Manages the "Display" tab, specifically focusing on collapsible/expandable sections.
*   **Data Structures:**
    *   `DisplaySettingsSection` (Union Type): Defines valid sections (e.g., 'theme', 'clockDisplay').
    *   `sectionTitles` (Map): Maps section keys to human-readable titles.
*   **Key Methods:**
    *   `expandSection(section)`: Clicks a section title to expand it.
    *   `verifySectionIsExpanded(section)`: Asserts expansion state by checking visibility of CSS classes `.section-min` (hidden) and `.section-max` (visible).

### 3. `NotificationsSettings` (notifications_settings.ts)
*   **Type:** Class
*   **Responsibilities:** Manages the "Notifications" tab, including keyword configuration and notification triggers.
*   **Data Structures:**
    *   `NotificationSettingsSection` (Union Type): Defines valid sections ('keysWithHighlight', 'keysWithNotification').
*   **Key Methods:**
    *   `expandSection(section)`: Expands specific sections (currently implements logic for 'keysWithHighlight').
    *   `verifySectionIsExpanded(section)`: Validates expansion by checking help text visibility and edit button state.
    *   `getKeywordsInput()`: Returns the Locator for the keyword input field.
    *   `save()`: Clicks the 'Save' button.

### 4. `SidebarSettings` (sidebar_settings.ts)
*   **Type:** Class
*   **Responsibilities:** Provides locators and visibility checks for the "Sidebar" settings tab.
*   **Key Methods:**
    *   `toBeVisible()`: Asserts the container is visible.
*   **Locators:** Encapsulates elements for unread categories and DM limits.

### 5. `AdvancedSettings` (advanced_settings.ts)
*   **Type:** Class
*   **Responsibilities:** Provides locators and visibility checks for the "Advanced" settings tab.
*   **Key Methods:**
    *   `toBeVisible()`: Asserts the container is visible.
*   **Locators:** Encapsulates elements for features like Ctrl+Enter sending, post formatting, and draft synchronization.

## Common Code Patterns

### Visibility Assertion
All components implement a standard visibility check method:
```typescript
async toBeVisible(): Promise<void> {
    await expect(this.container).toBeVisible();
}
```

### Section Expansion Logic
Specific components (`DisplaySettings`, `NotificationsSettings`) implement a similar pattern for handling expandable UI areas:
1.  Define a TypeScript Union type for valid sections.
2.  Implement `expandSection` to perform the click action.
3.  Implement `verifySectionIsExpanded` to validate the DOM state (checking specific CSS classes or element visibility).

### Tab Switching Pattern
The `SettingsModal` class encapsulates the logic for switching tabs, ensuring that the correct sub-component is returned to the caller for subsequent interactions.
```typescript
// Example pattern from settings_modal.ts
async openDisplayTab(): Promise<DisplaySettings> {
    // Click tab logic
    // Wait logic
    return new DisplaySettings(this.displayTabLocator);
}
```


---

## Summary

# Code Structure Documentation: `e2e-tests/playwright/lib/src/ui/components/channels/settings`
