# File Organization Rules

**Tier:** instructions
**Angle:** patterns


---

Based on the provided directory structure for the Mattermost codebase, the file organization rules are as follows:

### 1. Directory Structure
*   **Top-Level Categorization:** The codebase is divided into high-level functional areas, specifically `api` for backend/interface definitions and `e2e-tests` for end-to-end testing suites.
*   **Testing Framework Separation:** End-to-end tests are strictly separated by the tool used, with distinct top-level directories for `cypress` and `playwright`.
*   **Library-Based Architecture:** Within the Playwright testing suite, code is organized into a library structure (`lib/src`), separating test logic from test documentation (`docs`).
*   **Domain-Driven Nesting:** UI-related code is deeply nested according to the application's functional domains (e.g., `channels`, `system_console`).

### 2. File Naming
*   **Directory Naming:** Directories use **snake_case** for multi-word names (e.g., `channel_settings`, `site_configuration`, `user_management`). 
*   **Kebab-case for Tooling:** Top-level testing directories use **kebab-case** (e.g., `e2e-tests`).
*   *Note: Specific file naming patterns (extensions or suffixes) cannot be determined as no individual files were provided in the structure.*

### 3. File Placement
*   **API Definitions:** API-related source code is versioned, placed under `api/v4/source`.
*   **Feature-Specific API Logic:** Specific modules like `playbooks` have their own dedicated subdirectories under `api`.
*   **Test Utilities:** Shared testing helpers are located in `utils` folders within their respective framework directories (e.g., `e2e-tests/cypress/utils`).
*   **UI Logic vs. Page Objects:** In the Playwright suite, a distinction is made between reusable `components` and top-level `pages`.
*   **Administrative UI:** System administration components are grouped under `system_console/sections/`.

### 4. Related Files
*   **Component Grouping:** UI components are grouped by their parent feature. For example, all settings related to channels are grouped under `ui/components/channels/`.
*   **Deep Hierarchy:** Related UI sub-sections are nested within their parent feature's directory (e.g., `user_management/users` is a sub-directory of the user management section).
*   *Note: Patterns regarding how individual files (e.g., styles or tests) are grouped next to components are not observable.*

### 5. Special Directories
*   **`api/v4`**: Reserved for version-specific API implementations.
*   **`e2e-tests/playwright/lib/src/ui/pages`**: Dedicated to Page Object Models or page-level abstractions.
*   **`e2e-tests/playwright/lib/src/ui/components`**: Dedicated to granular, reusable UI elements.
*   **`e2e-tests/playwright/docs/accessibility`**: A specialized directory for accessibility-related testing documentation or configurations.


---

## Summary

File and directory organization rules for Mattermost Mattermost
