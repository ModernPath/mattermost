# Interfaces: e2e-tests/playwright

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright`

---

# Interfaces Documentation: `e2e-tests/playwright`

## Overview
This module serves as the End-to-End (E2E) testing subsystem. From an interfaces perspective, it primarily acts as a client to internal Mattermost libraries and a host for mock HTTP services required for testing isolation. It exposes interfaces for test reporting (via webhook generation), static analysis (linting), and test environment configuration.

## External Service Integrations

### LibreTranslate Mock Server
**File:** `mock_libre_translate.js`

The module implements a standalone HTTP mock server to simulate the LibreTranslate API during testing. This allows E2E tests to run without dependencies on external translation services.

*   **Protocol:** HTTP
*   **Default Port:** `3010` (configurable via `PORT` environment variable)
*   **Error Handling:** Returns `400` status code for invalid JSON input bodies.

#### API Endpoints

**1. Translate Text**
*   **Method:** `POST`
*   **Path:** `/translate`
*   **Request Body:** JSON containing `q` (text), `source` (language code), and `target` (language code).
*   **Response:** JSON object containing `translatedText`.
*   **Behavior:**
    *   Returns the original text if `source` and `target` languages are identical.
    *   If `source` is `auto`, uses the globally configured `sourceLanguage` variable.

**2. Detect Language**
*   **Method:** `POST`
*   **Path:** `/detect`
*   **Request Body:** JSON containing `q` (text).
*   **Response:** JSON object containing `language` (uses the globally configured `sourceLanguage`).

**3. List Languages**
*   **Method:** `GET`
*   **Path:** `/languages`
*   **Response:** JSON array of objects, each containing `code` and `name` (e.g., English, Spanish, French, German).

**4. Control Mock State**
*   **Method:** `POST`
*   **Path:** `/control`
*   **Request Body:** JSON containing `sourceLanguage`.
*   **Behavior:** Updates the global `sourceLanguage` variable used by the `/detect` and `/translate` endpoints.

---

## Reporting & Notification Interfaces

### Webhook Payload Generator
**File:** `report.webhookgen.js`

This script provides a programmatic interface for generating notification payloads based on test execution results. It does not send the request itself but outputs the payload to `stdout`.

*   **Interface Type:** Standard Output (stdout) Stream
*   **Output Format:** JSON String
*   **Input Dependencies:** Reads `results/reporter/results.json` and `results/summary.json` from the file system.

#### Payload Structure
The generated JSON object includes:
*   **Title:** Dynamically constructed based on the `TYPE` environment variable (PR, RELEASE, MASTER, CLOUD).
*   **Status:** "Passed" or "Failed".
*   **Priority:** "none", "low", "medium", or "high" based on pass rate.
*   **Color:** Green, yellow, orange, or red based on pass rate.
*   **Metadata:** Includes Docker image tags and server types.

#### Business Logic (Status Determination)
The interface calculates status based on the test pass rate:
*   **100%:** Status "Passed", Priority "none", Color Green.
*   **98% - 99.99%:** Status "Failed", Priority "low", Color Yellow.
*   **95% - 97.99%:** Status "Failed", Priority "medium", Color Orange.
*   **< 95%:** Status "Failed", Priority "high", Color Red.

---

## Internal Library Dependencies

The module integrates with several internal packages to execute tests and manage state.

### `@mattermost/playwright-lib`
*   **Usage:** Core library for testing abstractions and utilities.
*   **Integration Points:**
    *   **`global_setup.ts`:** Imports and executes `baseGlobalSetup` to initialize the test environment.
    *   **`playwright.config.ts`:** Imports configuration utilities.

### `@mattermost/client`
*   **Usage:** Client library for interacting with the Mattermost application.
*   **Integration:** Linked via workspace configuration in `package.json`.

### `@mattermost/types`
*   **Usage:** TypeScript type definitions.
*   **Integration:** Linked via workspace configuration in `package.json`.

---

## CLI & Script Interfaces

### Test Documentation Linter
**File:** `script/lint-test-docs.js`

A command-line interface tool for validating test specification files.

*   **Input:** File system scan of `specs/**/*.spec.ts`.
*   **Output:** Console logs (stdout/stderr) detailing validation errors, warnings, and pass/fail counts.
*   **Validation Rules:**
    *   Enforces test titles starting with `MM-T` ID.
    *   Enforces presence of JSDoc `@objective` tags.
    *   Enforces feature tags `{tag: '@feature_name'}`.
    *   Checks for specific action (`// #`) and verification (`// *`) comments.

### Post-Install Hook
**File:** `script/post_install.sh`

A shell script interface triggered after `npm install`.

*   **Environment Variable:** Checks `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD`. If set, execution is skipped.
*   **External Calls:** Invokes `npx playwright install chromium` and `npx playwright install firefox`.

---

## Utility Interfaces

### Random ID Generation
**File:** `utils/utils.ts`

*   **Function:** `getRandomId(length?: number): Promise<string>`
*   **Description:** Generates a random alphanumeric ID using UUID v4.
*   **Dependencies:** Dynamic import of `uuid` library.

### Asset Management
**File:** `asset/index.ts`

*   **Function:** `getAsset(filename: string): string`
*   **Description:** Retrieves the full file path for a static asset.
*   **Error Handling:** Throws an `Error` listing available assets if the requested file is not found.
*   **Constraint:** Only files not ending in `.ts` are considered valid assets.

---

## Test Framework Configuration

### Playwright Configuration
**File:** `playwright.config.ts`

Configures the integration with the Playwright test runner.

*   **Global Setup:** Links to `global_setup.ts`.
*   **Reporters:** Configures output interfaces for HTML, JSON, JUnit, and Blob reporting.
*   **Projects:** Defines distinct execution environments (setup, iPad, Chrome, Firefox) with specific device emulation and permissions.


---

## Summary

# Interfaces Documentation: `e2e-tests/playwright`
