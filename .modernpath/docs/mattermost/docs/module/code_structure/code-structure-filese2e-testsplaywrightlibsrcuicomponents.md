# Code Structure: e2e-tests/playwright/lib/src/ui/components

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/ui/components`

---

# Code Structure Documentation: `e2e-tests/playwright/lib/src/ui/components`

## Overview
This module implements the **Page Object Model (POM)** pattern for Playwright End-to-End (E2E) testing. It serves as a structural layer that abstracts the User Interface (UI) of the application into reusable TypeScript classes. The module organizes these components into a centralized namespace, facilitating interaction with specific UI regions such as headers, footers, and menus, as well as feature-specific areas like Channels and System Console.

## Directory Structure
The module consists of a root directory containing shared/global component definitions and an aggregator file. It references subdirectories for feature-specific components.

**Root Files (Analyzed):**
*   `global_header.ts` - Defines the `GlobalHeader` class.
*   `user_account_menu.ts` - Defines the `UserAccountMenu` class.
*   `main_header.ts` - Defines the `MainHeader` class.
*   `footer.ts` - Defines the `Footer` class.
*   `index.ts` - Barrel file for exports and namespace definition.

**Referenced Subdirectories (via `index.ts`):**
*   `channels/` - Contains components related to the Channels interface (e.g., `browse_channels_modal`, `app_bar`, `post`).
*   `system_console/` - Contains components related to the System Console interface (e.g., `navbar`, `sidebar`, `users`).

## Module Organization & Naming Conventions

### Barrel Pattern & Namespace
The module utilizes a barrel pattern via `index.ts` to aggregate and re-export all UI components.
*   **Namespace Object:** A constant `components` object is defined to group all imported classes.
*   **Logical Grouping:** Imports in `index.ts` are organized into three distinct categories:
    1.  **Shared/Global:** Components like `Footer`, `GlobalHeader`, `MainHeader`.
    2.  **Channels:** Feature-specific components located in the `./channels/` subdirectory.
    3.  **System Console:** Feature-specific components located in the `./system_console/` subdirectory.

### Naming Conventions
*   **Classes:** PascalCase (e.g., `GlobalHeader`, `UserAccountMenu`).
*   **Files:** kebab-case (e.g., `global_header.ts`, `user_account_menu.ts`).
*   **Methods:** camelCase (e.g., `toBeVisible`, `openSettings`).

## Key Components & Responsibilities

### `GlobalHeader` (`global_header.ts`)
*   **Responsibility:** Encapsulates logic for the global navigation header.
*   **Key Interactions:**
    *   Product switching (`switchProduct`).
    *   Opening settings modal (`openSettings`).
    *   Search interface control (`openSearch`, `closeSearch`).
    *   Accessing user menus (`openUserProfileMenu`, `openRecentMentions`).
*   **Dependencies:** Maintains a reference to the parent `ChannelsPage` to interact with page-level modals.

### `UserAccountMenu` (`user_account_menu.ts`)
*   **Responsibility:** Abstracts the user account dropdown menu.
*   **Key Elements:** Locators for status buttons (Online, Away, Do Not Disturb, Offline), profile access, and logout actions.
*   **Verification:** Includes `toBeVisible` to assert menu presence.

### `MainHeader` (`main_header.ts`)
*   **Responsibility:** Represents the application's main header section.
*   **Key Elements:** Logo and back button.
*   **Functionality:** Provides visibility assertions for the header container.

### `Footer` (`footer.ts`)
*   **Responsibility:** Models the application footer.
*   **Key Elements:** Copyright text and navigation links (About, Privacy Policy, Terms, Help).
*   **Functionality:** Provides visibility assertions for the copyright element.

### `index.ts`
*   **Responsibility:** Central export point.
*   **Structure:** Imports 50+ component classes from local files and subdirectories, re-exports them individually, and aggregates them into the `components` namespace object.

## Dependency Graph

### Internal Dependencies
*   **`global_header.ts`** imports from `../pages` (specifically to reference `ChannelsPage`).
*   **`index.ts`** imports from:
    *   Root component files (`./footer`, `./global_header`, etc.).
    *   `./channels/` (e.g., `./channels/app_bar`, `./channels/post`).
    *   `./system_console/` (e.g., `./system_console/navbar`, `./system_console/sidebar`).

### External Dependencies
All analyzed component files depend on the `@playwright/test` library.
*   **Runtime Dependencies:** `Locator`, `expect`.

```mermaid
graph TD
    subgraph "External Libraries"
        PW["@playwright/test"]
    end

    subgraph "Module: e2e-tests/playwright/lib/src/ui/components"
        INDEX["index.ts (Barrel/Aggregator)"]
        GH["global_header.ts"]
        UAM["user_account_menu.ts"]
        MH["main_header.ts"]
        FT["footer.ts"]
        
        subgraph "Referenced Subdirectories"
            CH["channels/"]
            SC["system_console/"]
        end
    end

    subgraph "Sibling Modules"
        PAGES["../pages"]
    end

    %% Dependencies
    INDEX --> GH
    INDEX --> UAM
    INDEX --> MH
    INDEX --> FT
    INDEX --> CH
    INDEX --> SC

    GH --> PAGES
    
    GH --> PW
    UAM --> PW
    MH --> PW
    FT --> PW
```

## Code Patterns & Architectural Decisions

### Page Object Model (POM)
Every analyzed file (`global_header.ts`, `user_account_menu.ts`, `main_header.ts`, `footer.ts`) explicitly implements the Page Object Model pattern.
*   **Encapsulation:** UI selectors and interaction logic are encapsulated within classes rather than scattered in test files.
*   **Constructor Injection:** Classes accept a `Locator` representing the parent container in their constructors to scope element searches.

### Visibility Assertion Pattern
A consistent pattern is observed across components for state verification:
*   **Method Name:** `toBeVisible()`
*   **Implementation:** Uses Playwright's `expect` to assert that the container or specific elements (like copyright text or headings) are visible before proceeding.

### Interaction Methods
Classes expose public methods that describe business actions (e.g., `switchProduct`, `openSettings`) rather than low-level click events. These methods typically return `Promise<void>` or specific Page Object types (e.g., `Promise<SettingsModal>`).

## Entry Points
*   **`index.ts`**: The primary entry point for consuming this module. External code imports components via this file to access the `components` namespace or individual component classes.


---

## Summary

# Code Structure Documentation: `e2e-tests/playwright/lib/src/ui/components`
