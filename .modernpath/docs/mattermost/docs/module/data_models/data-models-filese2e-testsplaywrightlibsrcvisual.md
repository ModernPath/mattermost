# Data Models: e2e-tests/playwright/lib/src/visual

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright/lib/src/visual`

---

# Data Models Documentation

## Module Overview
The `e2e-tests/playwright/lib/src/visual` module provides functionality for visual regression testing. From a data perspective, this module is responsible for capturing visual state (screenshots), processing metadata (test titles, viewports), and persisting this data either to the local file system via Playwright or to an external service via Percy.

**Note:** No explicit database schemas, entity classes, or migration files were found in the provided code analysis. This module operates on runtime data structures and external service integrations rather than persistent database entities.

## Data Structures (Runtime & Implicit)

The module does not define explicit TypeScript interfaces or classes within the provided files. However, the analysis reveals specific data structures utilized by the key functions.

### 1. Test Arguments (`testArgs`)
*   **Context:** Used by the `matchSnapshot` function in `index.ts`.
*   **Structure:** An object passed into the test function.
*   **Attributes:**
    *   `locator` (Optional): Used to identify a specific DOM element for screenshot capture. If present, only the element is screenshotted; if absent, the full page is captured.

### 2. Snapshot Metadata
*   **Context:** Used for naming and organizing visual artifacts.
*   **Attributes:**
    *   **Test Title:** Source string for generating filenames.
    *   **Project Name:** Used in Percy snapshot identification.
    *   **Viewport Width:** Used in Percy snapshot identification.
    *   **File Path:** Used in Percy snapshot identification.

## Data Persistence

This module handles persistence through two primary mechanisms, as evidenced in the file summaries.

### 1. Filesystem Storage (Playwright Screenshots)
*   **Mechanism:** Native Playwright screenshot comparison.
*   **Function:** `matchSnapshot` in `index.ts`.
*   **Data Stored:** Image files representing the visual state of the page or a specific element.
*   **Naming Convention:** Filenames are derived from the `test.title` using the following transformation rules:
    1.  Trim whitespace.
    2.  Remove illegal characters.
    3.  Replace spaces with hyphens.
    4.  Convert to lowercase.

### 2. External Service Storage (Percy)
*   **Mechanism:** HTTP requests to the Percy service.
*   **Function:** `snapshotWithPercy` in `percy.ts`.
*   **Data Stored:** Visual snapshots and associated metadata (Project name, viewport, file path, test title).
*   **Error Handling:** Persistence errors are caught and logged to the console without failing the test (Graceful Degradation).

## Data Validation & Processing

### Filename Sanitization
*   **Location:** `matchSnapshot` function in `index.ts`.
*   **Logic:** Ensures filenames are valid for the filesystem by sanitizing the test title string.
*   **Rules Applied:**
    *   Trim input.
    *   Filter illegal characters.
    *   Normalize spaces to hyphens.
    *   Enforce lowercase.

### Pre-Capture State Validation
*   **Location:** `matchSnapshot` function in `index.ts`.
*   **Logic:** Ensures data consistency by waiting for specific network states before persistence.
*   **States Required:** `networkidle` and `domcontentloaded`.
*   **Delay:** A 1-second delay is enforced after states are reached to ensure stability.

## Dependencies & Data Flow

### Internal Dependencies
*   **`@/types`**: Referenced in both files. The specific type definitions are not provided in the analysis, but this module relies on shared type definitions for test arguments and configuration.
*   **`@/test_config`**: Referenced in both files. Used to determine configuration states (e.g., `isPercyEnabled`, viewport settings).

### External Dependencies
*   **`@playwright/test`**: Provides the `expect` API for screenshot comparison and data capture.
*   **`@percy/playwright`**: Provides the interface for persisting data to the Percy service.

### Data Flow Summary
1.  **Input:** Test execution context provides `testArgs` (containing optional `locator`) and `test` object (containing `title`).
2.  **Processing:**
    *   Platform check (Linux only).
    *   Filename generation from `test.title`.
    *   Network wait states.
3.  **Persistence:**
    *   **Branch A (Playwright):** Screenshot saved to disk based on generated filename.
    *   **Branch B (Percy):** Snapshot data sent to external API if browser is Chromium and Percy is enabled.


---

## Summary

# Data Models Documentation
