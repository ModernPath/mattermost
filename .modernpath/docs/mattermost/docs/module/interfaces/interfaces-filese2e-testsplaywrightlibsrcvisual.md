# Interfaces: e2e-tests/playwright/lib/src/visual

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/visual`

---

# Interfaces Documentation: `e2e-tests/playwright/lib/src/visual`

## Overview
This module provides interfaces for visual regression testing within a Playwright E2E testing suite. It exposes APIs for capturing and comparing UI screenshots, integrating both Playwright's native comparison capabilities and the external Percy visual testing service. The module enforces specific platform and configuration constraints to ensure test consistency.

## External Service Integrations

### Percy Visual Testing Service
The module integrates with Percy via the `@percy/playwright` library to perform automated visual diffing.

*   **Integration Point:** `snapshotWithPercy` function in `e2e-tests/playwright/lib/src/visual/percy.ts`
*   **Protocol:** HTTP (indicated by `http` side effect)
*   **Configuration Requirements:**
    *   **Authentication:** Requires the `PERCY_TOKEN` environment variable to be set.
    *   **Browser Constraint:** Snapshots only execute if the browser type is Chromium.
    *   **Test Configuration:** Requires Percy to be enabled in the test configuration.
    *   **Viewport:** Requires a configured viewport to proceed.
*   **Error Handling:**
    *   Implements graceful degradation; errors during the Percy snapshot process are caught and logged to the console.
    *   Failures in this integration do not cause the test to fail, allowing execution to continue.

## Module APIs (Public Interfaces)

### `matchSnapshot`
*   **Location:** `e2e-tests/playwright/lib/src/visual/index.ts`
*   **Visibility:** Exported
*   **Purpose:** Executes visual regression tests by coordinating Playwright screenshot captures and optional Percy snapshots.
*   **Signature/Parameters:**
    *   Accepts `testArgs` (implied by usage), which may include a `locator` for element-specific screenshots.
    *   Utilizes the test title for snapshot naming.
*   **Returns:** `Promise<void>`
*   **Behavioral Constraints:**
    *   **Platform Guard:** Enforces execution only on the Linux platform. On non-Linux platforms, the function logs a console warning and returns early without performing visual checks.
    *   **Pre-capture States:** Mandates that the page reaches `networkidle` and `domcontentloaded` states with a 1-second delay before capturing screenshots.
*   **Side Effects:**
    *   **File System:** Writes screenshot files to disk.
    *   **DOM:** Interacts with the DOM to capture element or full-page states.

### `snapshotWithPercy`
*   **Location:** `e2e-tests/playwright/lib/src/visual/percy.ts`
*   **Visibility:** Default Export
*   **Purpose:** Conditionally captures a visual snapshot using the Percy service.
*   **Signature/Parameters:** Accepts a snapshot name (string).
*   **Returns:** `Promise<void>`
*   **Side Effects:** HTTP (communicates with external Percy service).

## Library Dependencies & Protocols

### Playwright Test API
*   **Library:** `@playwright/test`
*   **Usage:** The module utilizes the Playwright `expect` API to perform screenshot comparisons.
*   **Capabilities:**
    *   Supports full-page screenshots.
    *   Supports element-specific screenshots via Locators.

### Runtime Environment
*   **Library:** `node:os`
*   **Usage:** Used to detect the operating system platform to enforce the Linux-only execution rule for `matchSnapshot`.


---

## Summary

# Interfaces Documentation: `e2e-tests/playwright/lib/src/visual`
