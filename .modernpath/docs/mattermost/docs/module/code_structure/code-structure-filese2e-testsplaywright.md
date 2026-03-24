# Code Structure: e2e-tests/playwright

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright`

---

This document provides a developer-focused overview of the technical architecture and code organization for the Playwright-based end-to-end testing module.

## Module Overview
The `e2e-tests/playwright` module is a TypeScript-based testing suite structured as a workspace. It leverages the Playwright framework to perform functional, visual, and accessibility testing. The architecture emphasizes a separation between test specifications, shared library logic (Page Objects), and infrastructure utilities (linting, reporting, and mocking).

## Directory Structure

| Path | Purpose |
| :--- | :--- |
| `/asset` | Management of static test files (images, documents) with runtime discovery. |
| `/lib` | (Referenced in config) Contains shared Page Object Models and base testing logic. |
| `/script` | CI/CD utilities, post-install hooks, and custom documentation linters. |
| `/specs` | (Referenced in linter) Directory containing `.spec.ts` test files. |
| `/utils` | Common helper functions (e.g., unique ID generation). |
| `playwright.config.ts` | Global framework configuration and project definitions. |
| `global_setup.ts` | Initialization logic executed before the test suite runs. |

## Entry Points and Configuration

### 1. Test Configuration (`playwright.config.ts`)
The primary entry point for the framework. It defines:
*   **Timeouts:** 60s for tests, 10s for expectations.
*   **Projects:** Configures multiple execution environments including `setup`, `iPad`, `Chrome`, and `Firefox`.
*   **Reporters:** Configures `html`, `json`, `junit`, and `blob` outputs for different environments.
*   **Global Hooks:** References `global_setup.ts` for environment initialization.

### 2. Dependency Management (`package.json`)
Orchestrates the environment through:
*   **Workspaces:** Links to `@mattermost/playwright-lib` and other internal packages.
*   **Scripts:** Provides commands for filtered runs (smoke, visual, accessibility) and snapshot management.
*   **Post-Install:** Executes `script/post_install.sh` to provision Chromium and Firefox binaries.

### 3. TypeScript Configuration (`tsconfig.json`)
Configures the compiler for ES2022 and CommonJS. It utilizes **Path Aliases** for cleaner imports and enables **Composite Project** support for incremental builds.

## Key Components & Subsystems

### Documentation Linter (`script/lint-test-docs.js`)
A custom static analysis tool that enforces strict documentation standards on test files.
*   **Patterns:** Uses Regex matching to validate JSDoc blocks.
*   **Requirements:** Enforces `@objective` tags, `MM-T` ID prefixes in titles, and specific comment markers (`// #` for actions, `// *` for verifications).

### Mocking Infrastructure (`mock_libre_translate.js`)
A standalone HTTP server that simulates the LibreTranslate API.
*   **Role:** Allows E2E tests to simulate translation and language detection without external network dependencies.
*   **Logic:** Implements conditional translation (only translates if source and target languages differ).

### Reporting & Notifications (`report.webhookgen.js`)
A post-test utility that aggregates results from `results.json` and `summary.json`.
*   **Logic:** Calculates pass rates and determines notification priority (None, Low, Medium, High) based on percentage thresholds (100%, 98%, 95%).
*   **Output:** Generates a JSON payload for messaging platform webhooks (Mattermost/Slack).

### Asset Management (`asset/index.ts`)
A utility for managing static test files.
*   **Pattern:** Uses **Runtime Discovery** to scan the directory for files (excluding `.ts` files).
*   **Validation:** Throws descriptive errors listing all available assets if a requested file is missing.

## Dependency Graph

### Internal Dependencies
The module is tightly integrated with the Mattermost ecosystem:
*   `@mattermost/playwright-lib`: The core library containing base setup and shared logic.
*   `@mattermost/client`: API client for server interactions.
*   `@mattermost/types`: Shared TypeScript definitions.

### External Dependencies
*   **Core:** `playwright`, `typescript`.
*   **Utilities:** `luxon` (dates), `zod` (validation), `uuid` (IDs), `dayjs` (reporting).
*   **Testing Tools:** `@axe-core/playwright` (accessibility), `@percy/playwright` (visual regression).

## Architectural Patterns

### Page Object Model (POM)
As evidenced in `README.md` and `CLAUDE.OPTIONAL.md`, the suite follows the Page Object Model to abstract UI interactions into the `lib/` directory, keeping `specs/` focused on test logic.

### Global Setup/Teardown
The `global_setup.ts` file implements a **Facade Pattern**, wrapping `baseGlobalSetup` from the internal library. It handles initialization errors by providing context-aware messages including the server URL.

### Lazy Loading
The `utils/utils.ts` module implements **Lazy Loading** for the `uuid` library, importing it dynamically only when `getRandomId()` is invoked to optimize initial load time.

```mermaid
graph TD
    subgraph Configuration
        PC[playwright.config.ts] --> GS[global_setup.ts]
        TS[tsconfig.json]
    end

    subgraph Internal_Lib
        PL[@mattermost/playwright-lib]
        MC[@mattermost/client]
    end

    subgraph Utilities
        Linter[lint-test-docs.js]
        Mock[mock_libre_translate.js]
        WH[report.webhookgen.js]
        Assets[asset/index.ts]
    end

    PC --> PL
    GS --> PL
    PL --> MC
    Linter --> Specs[/*.spec.ts/]
```

## Code Standards
*   **Formatting:** Enforced via Prettier (`.prettierrc.json`) with a 120-character print width and single quotes.
*   **Locators:** Documentation mandates an accessibility-first approach (e.g., `getByRole`, `getByText`) over CSS selectors.
*   **Naming:** Tests must be prefixed with Jira-linked IDs (e.g., `MM-T1234`).


---

## Summary

This document provides a developer-focused overview of the technical architecture and code organization for the Playwright-based end-to-end testing module.
