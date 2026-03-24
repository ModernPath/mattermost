# Overview: e2e-tests/playwright/lib/src/visual

**Tier:** module
**Angle:** overview
**Target:** `e2e-tests/playwright/lib/src/visual`

---

# Visual Regression Testing Module Overview

## Executive Summary
This module provides the capability to perform automated visual regression testing within the End-to-End (E2E) testing framework. It solves the problem of detecting unintended visual changes in a user interface by capturing screenshots and comparing them against established baselines. The module supports two primary methods for visual validation: native Playwright screenshot comparison and integration with the Percy visual testing service.

To ensure reliability and consistency, the module enforces specific execution constraints. Visual regression tests are restricted to run only on Linux environments to maintain platform uniformity. Additionally, it incorporates pre-capture workflows, such as waiting for network stability, to ensure that screenshots are taken only when the page is fully rendered.

## Business Purpose and Goals
The primary purpose of this module is to perform visual regression testing using Playwright screenshots and/or Percy integration, guarded by platform and configuration checks. It aims to validate the visual integrity of the application during E2E testing by identifying discrepancies between the current UI state and expected snapshots.

## Key Capabilities and Features
Based on the implemented code, this module offers the following capabilities:

*   **Dual-Mode Visual Testing:** Supports both native Playwright screenshot comparison and Percy integration for visual diffing.
*   **Platform Enforcement:** Restricts the execution of visual regression tests to the Linux platform only; tests on other platforms are skipped with a console warning.
*   **Flexible Capture Scope:** Can capture screenshots of specific elements (if a locator is provided) or full-page screenshots.
*   **Stability Controls:** Implements pre-capture wait states, requiring the page to reach `networkidle` and `domcontentloaded` states with a 1-second delay before capturing an image.
*   **Automated Naming:** Generates standardized screenshot filenames by processing test titles (trimming, removing illegal characters, replacing spaces with hyphens, and lowercasing).
*   **Percy Integration Management:** Conditionally executes Percy snapshots based on browser type (Chromium only), configuration settings, and viewport availability.
*   **Resilient Error Handling:** For Percy snapshots, errors are logged to the console for debugging without causing the test to fail, allowing the test suite to proceed.

## Target Audience/Users
Not explicitly documented in the codebase.

## Business Domain Context
This module operates within the **End-to-End (E2E) Testing** subsystem, specifically focusing on **Visual Regression Testing**. It deals with the validation of User Interface (UI) states, ensuring that visual elements render correctly across different test scenarios.

## High-Level Architecture
The module consists of two main components that interact to provide visual testing capabilities:

```mermaid
graph TD
    A[matchSnapshot Function] -->|Condition: Percy Enabled & Chromium| B[snapshotWithPercy Function]
    A -->|Condition: Linux Platform| C[Playwright Screenshot Comparison]
    B -->|External Dependency| D[@percy/playwright]
    A -->|External Dependency| E[@playwright/test]
```

**Component Descriptions:**
*   **`matchSnapshot` (Entry Point):** Orchestrates the visual test. It checks the operating system, handles wait states, determines the capture scope (element vs. full page), and routes the request to either Playwright's native comparison or the Percy wrapper.
*   **`snapshotWithPercy` (Integration Wrapper):** Handles the specifics of communicating with the Percy service, ensuring that the correct browser (Chromium) and configuration are present before attempting a snapshot.

## Technology Stack Summary
The module is implemented using the following technologies:

*   **Languages:** TypeScript
*   **Testing Frameworks:** Playwright (`@playwright/test`)
*   **Visual Regression Services:** Percy (`@percy/playwright`)
*   **Utilities:** Chalk (likely for console output styling), Node.js OS module (for platform detection)

## Key Metrics and Scale
*   **Total Lines of Code:** 74
*   **Complexity:** Low
*   **Files:** 2


---

## Summary

# Visual Regression Testing Module Overview
