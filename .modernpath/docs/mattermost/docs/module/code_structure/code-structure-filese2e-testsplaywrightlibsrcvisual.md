# Code Structure: e2e-tests/playwright/lib/src/visual

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/visual`

---

# Code Structure Documentation: `e2e-tests/playwright/lib/src/visual`

## Module Overview
This module acts as an **entry point** for visual regression testing within the E2E Testing subsystem. It is implemented in TypeScript and consists of two files totaling 74 lines of code. The module provides functionality to capture and compare screenshots using both native Playwright capabilities and Percy integration, enforcing specific platform and configuration constraints during execution.

## Directory Structure
The module is organized into two specific files within the `e2e-tests/playwright/lib/src/visual` directory:

*   **`index.ts`**: The primary entry point containing the main visual regression logic.
*   **`percy.ts`**: A dedicated wrapper for Percy-specific visual snapshot integration.

## Key Components

### `index.ts`
This file serves as the main orchestrator for visual regression tests.

*   **Exported Function**: `matchSnapshot`
    *   **Signature**: `Promise<void>`
    *   **Responsibility**: Executes visual regression tests using either Playwright's built-in comparison or Percy integration.
    *   **Side Effects**: File system writes (screenshots), DOM interaction.
    *   **Logic Flow**:
        1.  **Platform Guard**: Checks `node:os` to ensure execution only occurs on Linux; issues a console warning and returns early on other platforms.
        2.  **State Stabilization**: Enforces a wait state for `networkidle` and `domcontentloaded` with a 1-second delay before capture.
        3.  **Filename Generation**: Sanitizes the test title by trimming, removing illegal characters, replacing spaces with hyphens, and converting to lowercase.
        4.  **Capture Strategy**: Conditionally captures a screenshot of a specific element (if a locator is provided in `testArgs`) or the full page.
        5.  **Percy Integration**: Constructs a snapshot name including project name, viewport width, file path, and test title, then triggers the Percy snapshot.

### `percy.ts`
This file implements a wrapper around the Percy SDK to handle conditional execution and error resilience.

*   **Exported Function**: `snapshotWithPercy` (Default Export)
    *   **Signature**: `Promise<void>`
    *   **Responsibility**: Captures a Percy visual snapshot subject to strict configuration checks.
    *   **Side Effects**: HTTP requests (to Percy service).
    *   **Logic Flow**:
        1.  **Browser Constraint**: Verifies the browser is Chromium.
        2.  **Configuration Constraints**: Checks that Percy is enabled in `test_config` and that a viewport is configured.
        3.  **Error Handling**: Uses a try-catch block to log snapshot errors to the console without failing the test (Graceful Degradation).

## Dependency Graph

The module relies on the following internal and external dependencies:

```mermaid
graph TD
    subgraph "Module: visual"
        Index[index.ts]
        Percy[percy.ts]
    end

    subgraph "Internal Dependencies"
        Util["@/util"]
        TestConfig["@/test_config"]
        Types["@/types"]
    end

    subgraph "External Dependencies"
        Chalk[chalk]
        Playwright["@playwright/test"]
        PercySDK["@percy/playwright"]
    end

    subgraph "Runtime"
        OS[node:os]
    end

    %% Relationships based on analysis data
    Index --> Util
    Index --> TestConfig
    Index --> Types
    Index --> Chalk
    Index --> Playwright
    Index --> OS
    Index --> Percy

    Percy --> TestConfig
    Percy --> Types
    Percy --> PercySDK
```

### Dependency Details

**`index.ts` Imports:**
*   **Internal**: `./percy`, `@/util`, `@/test_config`, `@/types`
*   **External**: `chalk`, `@playwright/test`
*   **Runtime**: `node:os`

**`percy.ts` Imports:**
*   **Internal**: `@/test_config`, `@/types`
*   **External**: `@percy/playwright`

## Architectural Patterns

Based on the provided code analysis, the following patterns are explicitly present:

1.  **Guard Clause**: Used extensively to enforce constraints before execution.
    *   In `index.ts`: Prevents execution on non-Linux platforms.
    *   In `percy.ts`: Prevents execution if browser is not Chromium or if Percy is disabled/unconfigured.
2.  **Wrapper Pattern**: The `percy.ts` module wraps the `@percy/playwright` SDK to add application-specific configuration checks and error handling.
3.  **Graceful Degradation**: In `percy.ts`, errors during snapshot capture are caught and logged without failing the test suite.
4.  **Async/Await**: Both key functions return `Promise<void>` and utilize asynchronous patterns for network and file operations.
5.  **Conditional Execution**: Logic branches based on platform, configuration flags, and the presence of specific arguments (e.g., locators).

## Code Organization & Logic Constraints

*   **Platform Locking**: Visual regression logic is structurally locked to the Linux platform via `node:os` checks in the entry point.
*   **Naming Conventions**: Filenames for screenshots are algorithmically generated from test titles using specific sanitization rules (lowercase, hyphens for spaces).
*   **State Management**: The code enforces a specific pre-capture sequence: `networkidle` -> `domcontentloaded` -> 1s delay.
*   **Scope of Capture**: The capture scope (element vs. full page) is determined dynamically by the presence of a `locator` in `testArgs`.


---

## Summary

# Code Structure Documentation: `e2e-tests/playwright/lib/src/visual`
