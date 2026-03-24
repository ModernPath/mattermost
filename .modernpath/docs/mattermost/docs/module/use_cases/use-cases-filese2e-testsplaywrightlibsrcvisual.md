# Use Cases: e2e-tests/playwright/lib/src/visual

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/playwright/lib/src/visual`

---

# Use Cases Documentation: Visual Regression Module

## Module Overview
This module provides automated visual regression testing capabilities for Playwright-based end-to-end test suites. It enables users to verify that the visual appearance of their application matches expected baselines. The module supports two primary methods of visual comparison: native Playwright screenshot comparison and integration with the Percy visual testing service.

The functionality is designed to ensure consistency by enforcing specific platform constraints and pre-capture wait states.

## User Roles and Personas
**Not explicitly defined in code.**
*(The code does not contain role-based access control or user authentication logic. The "user" in this context is implicitly the Quality Assurance engineer or Developer writing the test scripts.)*

## Key User Workflows

### Use Case 1: Execute Platform-Restricted Visual Regression
**User Goal:** Validate that the current state of a web page or specific UI element matches the stored baseline image.

**Trigger:** The user invokes the `matchSnapshot` function within a test script.

**Preconditions:**
*   The test environment must be running on the **Linux** platform.
*   The test configuration must have snapshot or Percy testing enabled.

**Workflow:**
1.  **Platform Validation:** The system checks the operating system.
    *   *Alternative Path:* If the platform is not Linux, the system logs a warning to the console and exits the workflow immediately without capturing a screenshot.
2.  **Stabilization Wait:** If on Linux, the system waits for the page to reach `networkidle` and `domcontentloaded` states, followed by a fixed 1-second delay to ensure visual stability.
3.  **Target Identification:** The system determines the capture target based on the provided arguments.
    *   *Path A (Element):* If a `locator` is provided in `testArgs`, the system targets that specific DOM element.
    *   *Path B (Full Page):* If no locator is provided, the system targets the entire page.
4.  **Capture & Compare:** The system captures a screenshot and compares it against the baseline using Playwright's `expect` API.
5.  **Naming Convention:** The system automatically generates a filename for the screenshot by trimming the test title, removing illegal characters, replacing spaces with hyphens, and converting to lowercase.

### Use Case 2: Integrate Percy Visual Analysis
**User Goal:** Upload a visual snapshot to the Percy service for diffing and review, integrated within the Playwright test.

**Trigger:** The `matchSnapshot` function internally calls `snapshotWithPercy` (or the user calls it directly if exported for that purpose, though the primary entry point is `index.ts`).

**Preconditions:**
*   The browser context must be **Chromium**.
*   Percy must be explicitly enabled in the test configuration.
*   A viewport must be configured.

**Workflow:**
1.  **Configuration Check:** The system verifies that the browser is Chromium, Percy is enabled, and the viewport is set.
    *   *Constraint:* If any of these conditions are not met, the snapshot is skipped.
2.  **Snapshot Execution:** The system captures the visual snapshot and sends it to Percy.
3.  **Identification:** The snapshot is tagged with metadata including the project name, viewport width, file path, and test title.
4.  **Error Handling:** If an error occurs during the Percy process (e.g., network issue or missing `PERCY_TOKEN`), the system logs the error to the console.
    *   *Critical Behavior:* The error does **not** fail the test; the test suite continues execution.

## Business Rules

### Execution Constraints
*   **Linux Enforcement:** Visual regression tests are strictly constrained to run only on the Linux platform. (Source: `index.ts`, lines 11-17)
*   **Browser Specificity:** Percy snapshots are only executed when the browser type is Chromium. (Source: `percy.ts`)
*   **Configuration Requirements:** Percy integration requires the feature to be enabled in configuration and a viewport to be defined. (Source: `percy.ts`)

### Data Handling & Validation
*   **Filename Sanitization:** Screenshot filenames must be derived from the test title by trimming, removing illegal characters, replacing spaces with hyphens, and lowercasing. (Source: `index.ts`, lines 19-23)
*   **Snapshot Naming:** Percy snapshot names must include the project name, viewport width, file path, and test title. (Source: `index.ts`, lines 38-39)

### Process Workflow
*   **Pre-Capture Stability:** Before capturing a visual snapshot, the system must enforce a wait state for `networkidle` and `domcontentloaded`, plus a 1-second delay. (Source: `index.ts`, lines 19-23)
*   **Scope Selection:** The capture scope is determined dynamically: specific element if a locator is present, otherwise the full page. (Source: `index.ts`, lines 29-34)

## Error Handling & Edge Cases

*   **Non-Linux Environment:** The system detects non-Linux platforms (e.g., Windows, macOS) and handles this by logging a console warning and returning early, effectively skipping the visual test to prevent platform-specific false positives.
*   **Percy Failures:** The system implements graceful degradation for Percy operations. If a Percy snapshot fails, the error is logged to the console, but the test itself is not failed, allowing the rest of the test suite to proceed.
*   **Screenshot Comparison Failures:** The system relies on Playwright's `expect` API to handle comparison errors, which will result in a test failure if the pixels do not match the baseline.


---

## Summary

# Use Cases Documentation: Visual Regression Module
