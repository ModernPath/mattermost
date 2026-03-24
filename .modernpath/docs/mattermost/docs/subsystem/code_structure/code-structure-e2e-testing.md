# Code Structure: E2E Testing

**Tier:** subsystem
**Angle:** code_structure
**Target:** `E2E Testing`

---

# E2E Testing Subsystem: Code Structure Documentation

## Overview
The E2E Testing subsystem is organized within `files/e2e-tests` and implements a dual-framework strategy utilizing Playwright and Cypress. The architecture is modular, centering on a reusable library module (`@mattermost/playwright-lib`) that encapsulates UI interaction logic (Page Object Model), server state management, and visual regression capabilities.

The code structure is segregated by testing framework, with Playwright containing a distinct library structure for shared components and utilities, while Cypress maintains its own utility structure. Additionally, server-side plugin API tests are located within the server directory structure.

## Directory Structure

The subsystem is organized into the following primary directories:

```mermaid
graph TD
    Root[files/e2e-tests] --> Playwright[playwright]
    Root --> Cypress[cypress]
    
    Playwright --> Lib[lib]
    Playwright --> Docs[docs]
    
    Lib --> Src[src]
    Src --> Server[server]
    Src --> Visual[visual]
    Src --> UI[ui]
    
    UI --> Components[components]
    UI --> Pages[pages]
    
    Components --> Channels[channels]
    Components --> SystemConsole[system_console]
    
    Channels --> Settings[settings]
    
    SystemConsole --> Sections[sections]
    Sections --> UserManagement[user_management]
    UserManagement --> Users[users]
    
    Docs --> Accessibility[accessibility]
    
    Cypress --> Utils[utils]
    
    ServerTests[server/channels/app] --> PluginApiTests[plugin_api_tests]
```

### `e2e-tests/playwright`
This directory contains the Playwright-based testing infrastructure. It serves as the container for the core testing library and documentation.

*   **`lib`**: Contains the `@mattermost/playwright-lib` module. This directory encapsulates the reusable code for Playwright tests, separating the test logic from the implementation details of UI interaction and server management.
*   **`docs`**: Stores documentation specific to the Playwright implementation, notably including an `accessibility` subdirectory.

### `e2e-tests/playwright/lib/src`
The source directory for the Playwright library is organized by functional domain, separating server interaction, visual testing, and UI interaction.

*   **`server`**: Manages test data generation and server state. This module provides API clients for entities such as teams, users, and channels.
*   **`visual`**: Dedicated to visual regression testing. It houses the logic for executing Playwright screenshots and integrating with Percy.
*   **`ui`**: Contains the Page Object Model (POM) library. It is further subdivided into `pages` (for high-level page interactions) and `components` (for specific UI elements).

### `e2e-tests/playwright/lib/src/ui`
This directory implements the UI interaction layer using a Page Object Model pattern.

*   **`pages`**: Contains Page Objects representing high-level pages (e.g., Authentication pages, main workflows).
*   **`components`**: Contains Page Objects representing reusable UI components. The structure here mirrors the application's UI hierarchy:
    *   **`channels`**: Contains components specific to the Channels interface, such as `settings`.
    *   **`system_console`**: Contains components for the System Console. This is nested by section, for example:
        *   `sections/user_management`: Handles the User Management section.
        *   `sections/user_management/users`: Specifically handles the Users sub-section within User Management.

### `e2e-tests/cypress`
This directory hosts the Cypress testing suite. The structure is simpler than the Playwright lib, focused on test execution and utilities.

*   **`utils`**: Contains utility functions and helper modules specific to Cypress test execution.

### `server/channels/app/plugin_api_tests`
Located outside the main `e2e-tests` directory, this path contains server-side plugin API tests, indicating that E2E testing spans both client-side automation and server-side API validation.

## Architectural Patterns

### Page Object Model (POM)
The subsystem explicitly employs a Page Object Model to decouple test logic from UI implementation details.
*   **Evidence**: The directory structure `e2e-tests/playwright/lib/src/ui` separates generic `pages` from specific `components`.
*   **Organization**: Components are organized hierarchically (e.g., `system_console/sections/user_management`), reflecting the structure of the application being tested.

### Functional Separation
The `@mattermost/playwright-lib` module is organized by functional responsibility rather than purely by file type.
*   **Server Layer**: The `server` directory isolates API clients and state management.
*   **Visual Layer**: The `visual` directory isolates screenshot and regression logic.
*   **UI Layer**: The `ui` directory isolates interaction logic.

### Dual Framework Strategy
The subsystem maintains parallel structures for Playwright and Cypress.
*   **Playwright**: Highly structured with a dedicated library (`lib`) for abstraction and reusability.
*   **Cypress**: Structure is evidenced primarily by the presence of a `utils` directory.
*   **Server Tests**: Distinct from client-side E2E tests, plugin API tests are located within the server application code.

## Key Components and Responsibilities

Based on the directory structure and subsystem information:

| Component Path | Responsibility |
| :--- | :--- |
| `e2e-tests/playwright/lib/src/server` | Manages test data generation and server state via API clients (teams, users, channels). |
| `e2e-tests/playwright/lib/src/ui/components` | Provides a reusable library for interacting with specific UI components (Channels, System Console). |
| `e2e-tests/playwright/lib/src/ui/pages` | Provides a reusable library for interacting with full pages (e.g., Authentication). |
| `e2e-tests/playwright/lib/src/visual` | Handles visual regression testing execution (screenshots, Percy integration). |
| `e2e-tests/playwright/docs/accessibility` | Documentation related to accessibility (a11y) compliance testing. |
| `e2e-tests/cypress/utils` | Utility functions for Cypress test execution. |
| `server/channels/app/plugin_api_tests` | Execution of plugin API tests. |

## External Dependencies and Integrations

Based on the subsystem description and code structure, the following technologies are explicitly utilized:

*   **Playwright**: Used for automating user interaction flows across Channels, System Console, and Authentication pages.
*   **Cypress**: Used for E2E testing (specific utility structure evidenced).
*   **axe-core**: Used for accessibility compliance testing.
*   **Percy**: Integrated for visual regression testing.
*   **API Clients**: Used within the `server` module to manage backend state.

## Entry Points and Configuration

*   **Not determined from available documentation**: Specific entry point files (e.g., `playwright.config.ts`, `cypress.config.js`) or build configuration details are not explicitly detailed in the provided module documentation summaries. The documentation focuses on the library and source code organization rather than configuration files.


---

## Summary

# E2E Testing Subsystem: Code Structure Documentation
