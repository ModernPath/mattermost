# Use Cases: e2e-tests/cypress

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/cypress`

---

# Use Cases Documentation: `e2e-tests/cypress`

## Overview
This module provides the infrastructure and workflows required to execute End-to-End (E2E) tests for the application. It supports both automated execution within Continuous Integration (CI) environments and manual execution by developers. The module handles test orchestration, result reporting, artifact management, and the simulation of backend services (such as webhooks and OAuth providers) to isolate test environments.

**Note:** The provided file analysis data consists primarily of test infrastructure, configuration, and mock server code. It does not contain the actual test specification files (`.spec.js` or `.cy.js`) that define specific application user journeys (e.g., "User logs in," "User creates a channel"). Therefore, the use cases documented below focus on the **testing workflows** and **service simulations** implemented in the infrastructure code, rather than the business workflows of the application under test.

## User Roles and Personas
*   **Application User Roles:** Not explicitly defined in the provided infrastructure code.
*   **System Actors (Inferred from code structure):**
    *   **CI/CD System:** An automated pipeline that triggers test cycles, executes tests, and processes reports.
    *   **Test Engineer / Developer:** A user who manually executes test suites, configures environments, or reviews test reports.
    *   **Test Automation Dashboard:** An external service that manages test specifications and stores results.
    *   **Mock Server:** A local service simulating backend logic for interactive features.

## Key Use Cases

### 1. Orchestrate CI Test Cycle (Dashboard-Driven)
**Description:** Automates the retrieval, execution, and reporting of tests in a CI environment by coordinating with an external Test Automation Dashboard.

**Workflow:**
1.  **Generate Cycle:** The system generates a test cycle by filtering and sorting test files based on metadata (stage, group, file pattern) and registers the cycle with the dashboard (`generate_test_cycle.js`).
2.  **Fetch and Execute:** The orchestrator recursively fetches test specifications from the dashboard (`run_test_cycle.js` -> `runSpecFragment`).
3.  **Run Cypress:** For each spec, the system executes Cypress tests in the configured browser and mode (headless or non-headless) (`runCypressTest`).
4.  **Handle Connection Errors:** If a connection or timeout error occurs with the dashboard server, the system implements a retry mechanism, attempting up to 5 times before failing.
5.  **Save Results:** After execution, the system processes results, extracts statistics, truncates error messages (max 5000 chars), uploads screenshots, and records data to the dashboard (`saveResult`).
6.  **Environment Details:** Runtime environment details (Cypress version, OS, Node version) are written to a file and updated on the dashboard only once during the first test execution.

**Business Rules:**
*   Test execution must be retried up to 5 times if connection or timeout errors occur with the dashboard server.
*   Text content (error messages, code frames) must be truncated to a maximum of 5000 characters.
*   Environment details are recorded only once per cycle.

### 2. Execute Targeted Test Suite (CLI-Driven)
**Description:** Allows a user or CI script to execute specific subsets of tests based on command-line arguments, supporting parallel execution and stress testing.

**Workflow:**
1.  **Filter Tests:** The system retrieves test files and applies filters based on stage, group, or file patterns provided via CLI arguments (`run_tests.js`).
2.  **Configure Execution:** The system determines if tests should run sequentially, in parallel parts, or be repeated for stress testing.
3.  **Execute Cypress:** The system iterates through sorted test files and executes them using Cypress.
4.  **Aggregate Results:** The system aggregates pass/fail counts in memory and writes the results to `testPasses.json`.
5.  **Environment Setup:** Environment details are written to `environment.json` only during the first test file execution.

**Business Rules:**
*   If no test files are found matching the criteria, execution must terminate immediately.
*   Cypress retries are disabled (set to 0) when stress test count is greater than 1 to ensure accurate failure counting.
*   Test pass/fail counts are aggregated to support stress test reporting.

### 3. Process and Publish Test Reports
**Description:** Consolidates test results after execution, generates reports, uploads artifacts, and notifies external systems.

**Workflow:**
1.  **Merge Reports:** The system merges multiple JSON report files into a single comprehensive report (`save_report.js`).
2.  **Generate Artifacts:** HTML and summary reports are generated.
3.  **Upload Artifacts:** Reports and artifacts are uploaded to AWS S3.
4.  **Notify Mattermost:**
    *   **Diagnostic Reports:** Sent if the test type is 'RELEASE' and diagnostic webhook/user/team IDs are configured.
    *   **Summary Reports:** Sent to the community channel if the test type is not 'NONE' and a webhook URL is provided.
5.  **Update Test Management:** If enabled via environment variable (`TM4J_ENABLE`), the system integrates with the Test Management system (TM4J) to create test cycles and executions.

**Business Rules:**
*   Diagnostic reports are sent only for 'RELEASE' type tests with specific configuration.
*   Summary reports are sent only if test type is not 'NONE'.
*   TM4J integration is skipped unless explicitly enabled.

### 4. Simulate Interactive Application Features (Mock Server)
**Description:** Provides a mock HTTP backend to simulate interactive Mattermost features, allowing E2E tests to run without dependencies on a live backend server.

**Workflow:**
1.  **Setup Configuration:** The mock server configures base URLs, webhook URLs, and admin credentials (`doSetup`).
2.  **Handle Slash Commands:** The server receives slash command requests and triggers specific actions, such as opening dialogs (`onDialogRequest`, `onSimpleDialogRequest`, etc.).
3.  **Handle Dialog Submissions:** The server processes submissions for various dialog types, including boolean, multi-select, dynamic select, and datetime dialogs.
4.  **Simulate OAuth 2.0 Flow:**
    *   **Initialize:** Client credentials are initialized (`postSendOauthCredentials`).
    *   **Authorize:** The server redirects the client to an authorization URI (`getStartOAuth`).
    *   **Callback:** The server handles the OAuth callback, exchanges the code for a token, and stores the authenticated user (`getCompleteOauth`).
    *   **Action:** The server posts messages using the stored OAuth token (`postOAuthMessage`).
5.  **Handle Dynamic Selects:** The server provides options for dynamic select fields, filtering them case-insensitively against text labels and values when search text is provided (`onDynamicSelectSource`).

**Business Rules:**
*   Dynamic select options are limited to the first 6 results if no search text is provided.
*   Dynamic select options are filtered case-insensitively when search text is present.

## Edge Cases and Error Handling

*   **Dashboard Connection Failures:** The `runSpecFragment` function in `run_test_cycle.js` explicitly checks for error codes in the spec response and implements a recursive retry mechanism (up to 5 retries) to handle transient connection issues.
*   **Empty Test Suites:** The `run_tests.js` script checks if no test files are found after filtering and logs an error, terminating execution to prevent running an empty cycle.
*   **OAuth Failures:** The `getCompleteOauth` function in `webhook_serve.js` includes a catch block to handle errors during the OAuth callback process, though the specific error response behavior is not detailed in the summary.
*   **Data Overflow:** The `trimToMaxLength` function in `run_test_cycle.js` prevents data overflow in storage by truncating strings (like error messages) to 5000 characters before saving.

## Common Usage Patterns

*   **Recursive Execution:** Test execution in `run_test_cycle.js` follows a recursive pattern (`runSpec` calling `runSpecFragment`) to process spec files sequentially until completion.
*   **Configuration via Environment Variables:** Behavior across multiple files (`run_tests.js`, `generate_test_cycle.js`, `save_report.js`, `cypress.config.ts`) is heavily driven by environment variables (e.g., `BROWSER`, `HEADLESS`, `TM4J_ENABLE`, test type).
*   **Mocking for Isolation:** The `webhook_serve.js` server isolates E2E tests by providing deterministic responses for complex workflows like OAuth and Dialogs, removing the need for a full backend stack during testing.
*   **Test Isolation Strategy:** The `cypress.config.ts` configuration explicitly disables `testIsolation`, indicating that tests within the suite are designed to share cookies and local storage.


---

## Summary

# Use Cases Documentation: `e2e-tests/cypress`
