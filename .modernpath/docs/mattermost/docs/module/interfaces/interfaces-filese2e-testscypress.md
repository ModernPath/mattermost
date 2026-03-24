# Interfaces: e2e-tests/cypress

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/cypress`

---

# Interfaces Documentation: `e2e-tests/cypress`

## Overview
The `e2e-tests/cypress` module provides the interfaces and integration points for End-to-End (E2E) testing. It acts as a client to external services (Test Automation Dashboard, AWS S3, TM4J), a mock server for interactive feature testing, and a command-line interface for test execution.

## External Service Integrations

### Test Automation Dashboard
The module integrates with an external Test Automation Dashboard to orchestrate and report on test cycles in CI environments.

*   **Integration Files:** `run_test_cycle.js`, `generate_test_cycle.js`
*   **Protocol:** HTTP (via internal `./utils/dashboard` utility)
*   **Operations:**
    *   **Cycle Registration:** `generate_test_cycle.js` registers a new test cycle with the dashboard based on filtered and sorted test specifications.
    *   **Spec Retrieval:** `run_test_cycle.js` (function `runSpecFragment`) fetches test specifications to run from the dashboard.
    *   **Result Reporting:** `run_test_cycle.js` (function `saveResult`) records test results, statistics, and environment details back to the dashboard.
    *   **Screenshot Upload:** `saveResult` uploads screenshots associated with test failures.
*   **Error Handling:** Implements a retry mechanism for dashboard connection errors (up to 5 retries) within `runSpecFragment`. It checks for error codes in the spec response and recursively retries.

### AWS S3
The module integrates with Amazon S3 for artifact storage.

*   **Integration File:** `save_report.js`
*   **Protocol:** HTTP (via AWS SDK)
*   **Operations:**
    *   **Artifact Upload:** `save_report.js` uploads test reports and artifacts to S3 buckets.
*   **Dependencies:** Uses `@aws-sdk/client-s3` and `@aws-sdk/lib-storage` (defined in `package.json`).

### Mattermost (Webhooks)
The module sends notifications to Mattermost channels via webhooks.

*   **Integration File:** `save_report.js`
*   **Protocol:** HTTP (Webhooks)
*   **Operations:**
    *   **Diagnostic Reports:** Sends diagnostic reports if the test type is 'RELEASE' and specific diagnostic configuration (webhook/user/team IDs) is present.
    *   **Summary Reports:** Sends summary reports to the community channel if the test type is not 'NONE' and a webhook URL is provided.

### TM4J (Test Management)
The module integrates with a Test Management system (TM4J) to track test execution.

*   **Integration File:** `save_report.js`
*   **Protocol:** Not determined from available code (abstracted via internal utils).
*   **Operations:**
    *   **Cycle Creation:** Creates test cycles and executions based on environment variables.
    *   **Conditional Execution:** Integration is skipped unless the `TM4J_ENABLE` environment variable is set to 'true'.

## Mock HTTP Server (`webhook_serve.js`)

This file implements an Express server that acts as a mock backend to simulate webhook, dialog, and OAuth responses during E2E testing. It isolates tests from dependencies on a real running server.

### Server Configuration
*   **Framework:** Express
*   **Dependencies:** `express`, `axios`, `client-oauth2`

### API Endpoints (Mock)
The server exposes the following endpoints (defined by handler functions):

*   **`ping`**
    *   **Method:** GET (implied by health check nature)
    *   **Purpose:** Health check.
    *   **Response:** JSON with status message and list of available routes.

*   **`doSetup`**
    *   **Purpose:** Configures base URL, webhook URL, and admin credentials for subsequent requests.
    *   **Response:** HTTP 201 status.

*   **OAuth 2.0 Flow Endpoints**
    *   **`postSendOauthCredentials`**: Initializes the OAuth client with app ID and secret. Returns HTTP 200.
    *   **`getStartOAuth`**: Redirects the client to the authorization URI.
    *   **`getCompleteOauth`**: Handles the OAuth callback, exchanges code for a token, and stores the authenticated user. Returns HTTP 200 or error.
    *   **`postOAuthMessage`**: Posts a message to the configured API using the stored OAuth token. Returns HTTP 200.

*   **Interactive Message Endpoints**
    *   **`postSlackCompatibleMessageResponse`**: Returns a mock Slack-compatible message response.
    *   **`postMessageMenus`**: Handles message menu interactions; returns ephemeral text based on the action.

*   **Dialog Endpoints**
    *   **`onDialogRequest`**: Handles requests to open a full dialog via slash command.
    *   **`onSimpleDialogRequest`**: Handles requests to open a simple dialog.
    *   **`onUserAndChannelDialogRequest`**: Handles requests to open a user and channel dialog.
    *   **`onBooleanDialogRequest`**: Handles requests to open a boolean dialog.
    *   **`onMultiSelectDialogRequest`**: Handles requests to open a multiselect dialog (supports defaults via query params).
    *   **`onDynamicSelectDialogRequest`**: Handles requests to open a dynamic select dialog.
    *   **`onDateTimeDialogRequest`**: Handles requests to open a datetime dialog (type selected via command text).
    *   **`onDateTimeDialogSubmit`**: Registered handler for datetime dialog submissions.

*   **Dynamic Select Source**
    *   **`onDynamicSelectSource`**: Provides options for a dynamic select field.
        *   **Logic:** Limits results to the first 6 if no search text is provided. Filters case-insensitively against text label and value if search text is present.

## Command Line Interface (CLI)

The module exposes a CLI for executing tests locally or in CI.

*   **Integration File:** `run_tests.js`
*   **Library:** `yargs`
*   **Capabilities:**
    *   Accepts arguments for filtering, grouping, and parallelization of tests.
    *   Supports stress testing by repeating spec files.
    *   Configures browser and headless mode settings.

## Cypress Configuration Interface

*   **Integration File:** `cypress.config.ts`
*   **Purpose:** Defines the configuration interface for the Cypress test runner.
*   **Key Settings:**
    *   **Environment Variables:** Defines a comprehensive set of environment variables for connecting to local services (Database, LDAP, MinIO) and setting admin credentials.
    *   **Test Isolation:** Configured to `false` (tests share cookies and local storage).
    *   **Security:** Chrome Web Security is disabled to allow cross-origin requests.
    *   **Retries:** Configured for 2 retries in run mode, 0 in open mode.
    *   **Plugin Integration:** Uses `setupNodeEvents` to load custom plugins from `./tests/plugins/index.js`.


---

## Summary

# Interfaces Documentation: `e2e-tests/cypress`
