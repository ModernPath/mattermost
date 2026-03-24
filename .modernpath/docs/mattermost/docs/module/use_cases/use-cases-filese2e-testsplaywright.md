# Use Cases: e2e-tests/playwright

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/playwright`

---

This documentation describes the user-facing workflows and business processes implemented within the Playwright E2E testing module.

## Overview
The `e2e-tests/playwright` module provides a comprehensive environment for developers and QA engineers to validate the Mattermost application through automated end-to-end testing. It supports functional testing, visual regression analysis, accessibility auditing, and automated result reporting.

## User Roles and Personas
*   **Not explicitly defined in code:** The module does not contain specific authorization or role-based access control logic for the testing framework itself. It is intended for use by developers and QA engineers in local and CI/CD environments.

## Key User Journeys and Workflows

### 1. Test Environment Setup
Users prepare the environment for testing through two primary workflows:
*   **Source-based Setup:** Running the Mattermost server directly from the source code.
*   **Docker-based Setup:** Utilizing Docker containers to provide a consistent server environment.
*   **Dependency Provisioning:** Users execute `post_install.sh` (via npm) to automatically download and install required browser binaries (Chromium and Firefox).

### 2. Test Execution & Debugging
Users interact with the test suite using various execution patterns defined in `package.json` and `README.md`:
*   **Standard Execution:** Running the full suite or specific test files using Playwright.
*   **Filtered Runs:** Executing subsets of tests such as "smoke tests" to verify core functionality quickly.
*   **UI Mode Debugging:** Utilizing Playwright's interactive UI mode to step through tests, inspect locators, and debug failures visually.
*   **Slow-motion Execution:** Running tests at a reduced speed to observe UI interactions in real-time.

### 3. Visual Regression Testing
Users ensure UI consistency through two distinct visual workflows:
*   **Percy Integration:** Uploading screenshots to the Percy platform for visual diffing. The system is configured to use deferred uploads (`.percy.yml`) to prevent blocking the build process.
*   **Built-in Snapshots:** Using Playwright’s native snapshot capabilities to compare current UI states against baseline images stored in the repository.

### 4. Accessibility Auditing
Users verify that the application meets inclusive design standards:
*   **WCAG Compliance:** Running specialized accessibility tests targeting WCAG 2.1 AA standards.
*   **Accessibility-First Locators:** Following a workflow that prioritizes finding UI elements via accessibility roles and labels (e.g., `getByRole`, `getByLabel`) rather than CSS selectors.

### 5. Test Authoring & Documentation
To maintain high standards for test quality, users follow a structured authoring workflow:
*   **Standardized Documentation:** Every test must include a JSDoc block with `@objective` and optional `@precondition` tags.
*   **Traceability:** Test titles must start with a unique identifier (e.g., `MM-T1234`) to link them to the test management system.
*   **Internal Commenting:** Users must mark steps within the test body using `// #` for actions and `// *` for verifications.
*   **Automated Validation:** Users run a custom linter (`script/lint-test-docs.js`) to verify that their test files adhere to these documentation and formatting rules.

## Business Process: Automated Result Reporting
The module implements an automated workflow for communicating test results to stakeholders after a test run completes (`report.webhookgen.js`):

1.  **Data Aggregation:** The system reads results from `results.json` and `summary.json`.
2.  **Pass Rate Calculation:** It determines the success percentage of the test run.
3.  **Status Determination:**
    *   **100% Pass:** Status "Passed", Priority "None", Color "Green".
    *   **98% - 99.9% Pass:** Status "Failed", Priority "Low", Color "Yellow".
    *   **95% - 97.9% Pass:** Status "Failed", Priority "Medium", Color "Orange".
    *   **Below 95% Pass:** Status "Failed", Priority "High", Color "Red".
4.  **Notification Generation:** A JSON payload is constructed, including metadata like build type (PR, Release, Master, or Cloud) and Docker image tags.
5.  **Webhook Dispatch:** The payload is output for delivery to a messaging platform (e.g., Mattermost or Slack).

## Specialized Testing Scenarios

### Translation Service Mocking
For tests involving multi-language support or translation features, users can deploy a mock LibreTranslate server (`mock_libre_translate.js`).
*   **Workflow:** The mock server simulates API endpoints for `/translate`, `/detect`, and `/languages`.
*   **Dynamic Control:** Users can update the "detected" source language on-the-fly via a control endpoint to test how the UI reacts to different language inputs without relying on an external API.

### Test Data Generation
Users utilize a utility workflow to ensure data uniqueness during parallel test runs:
*   **Unique Identifiers:** Generating random alphanumeric IDs (default 7 characters) for creating unique users, channels, or teams using `utils.ts`.
*   **Asset Management:** Retrieving static files (images, documents) for upload tests via `asset/index.ts`, which validates that the requested file exists before the test proceeds.

## Edge Cases and Error Handling
*   **Setup Failures:** If the global setup fails, the system catches the error and provides a descriptive message including the target server URL to assist in troubleshooting (`global_setup.ts`).
*   **Missing Assets:** If a test requests a file that does not exist in the assets directory, the system throws an error listing all available valid assets (`asset/index.ts`).
*   **Mock API Errors:** The mock translation server returns a `400 Bad Request` if it receives invalid JSON, simulating real-world API error handling (`mock_libre_translate.js`).
*   **Linter Failures:** The documentation linter identifies and reports missing JSDoc tags, incorrect test IDs, or missing action/verification comments, preventing non-compliant tests from being merged.


---

## Summary

This documentation describes the user-facing workflows and business processes implemented within the Playwright E2E testing module.
