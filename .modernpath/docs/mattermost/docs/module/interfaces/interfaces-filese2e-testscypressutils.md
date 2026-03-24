# Interfaces: e2e-tests/cypress/utils

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/cypress/utils`

---

# Interfaces Documentation: `e2e-tests/cypress/utils`

## Overview
This module provides utility interfaces for E2E testing infrastructure, primarily focusing on test orchestration, artifact archival, and data structure generation for integration testing. It bridges the test suite with external cloud storage (AWS S3), the local file system, and simulated webhook endpoints.

## External Service Integrations

### AWS S3 (Simple Storage Service)
**Module:** `e2e-tests/cypress/utils/artifacts.js`

This module integrates with AWS S3 to upload test report artifacts (e.g., Mochawesome reports) after test execution.

*   **Protocol/SDK:** Uses `@aws-sdk/client-s3` and `@aws-sdk/lib-storage`.
*   **Authentication:** Relies on environment variables for credentials.
    *   `S3_BUCKET`: Target bucket name.
    *   `ACCESS_KEY_ID`: AWS access key.
    *   `SECRET_ACCESS_KEY`: AWS secret key.
*   **Configuration:** Reads build metadata from environment variables to determine the S3 folder structure:
    *   `BUILD_ID`
    *   `BRANCH`
    *   `BUILD_TAG`
*   **Interface Function:** `saveArtifacts()`
    *   **Returns:** `Promise<Object>` resolving to `{ success: boolean, reportLink: string }`.
    *   **Behavior:** Recursively discovers files in the report directory and uploads them concurrently. It sets `Content-Type` and `Charset` headers based on the file's MIME type.

## System & Environment Interfaces

### File System & Shell Commands
**Module:** `e2e-tests/cypress/utils/file.js`

This module interfaces directly with the operating system's file system and shell to discover and filter test files.

*   **Dependencies:** `fs`, `shelljs`.
*   **Shell Integration:**
    *   Executes `grep` commands (via `grepCommand` and `grepFiles`) to search for specific metadata tags within test files.
    *   Executes `find` commands (via `findFiles`) to locate files matching specific patterns recursively.
*   **CLI Integration:**
    *   Reads command-line arguments via `yargs` (accessing `process.argv`) to determine filtering criteria (e.g., stage, group, platform, browser).

### Environment Variables
**Module:** `e2e-tests/cypress/utils/artifacts.js`

The module interfaces with the runtime environment to read configuration data.

*   **Variables Used:** `S3_BUCKET`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY`, `BUILD_ID`, `BRANCH`, `BUILD_TAG`.
*   **Behavior:** Upload logic is conditional; if AWS credentials are not present in the environment, the upload process is skipped.

## Data Interface Definitions

### Webhook Payload Generation
**Module:** `e2e-tests/cypress/utils/webhook_utils.js`

This module defines the JSON data structures (contracts) for interactive dialog and form response payloads, specifically targeting Mattermost webhook workflows. It does not perform HTTP requests itself but provides the data structures required for them.

*   **Data Structures:**
    *   **Interactive Dialog:** JSON objects containing elements like text inputs, selects, and booleans.
    *   **Form Response:** JSON objects representing form submissions.
*   **Interface Functions:**
    *   `createDialog(config)`: Returns an object representing the dialog payload.
    *   `createFormResponse(config)`: Returns an object representing the form response.
    *   `createElement(type, config)`: Returns an object representing a specific form element.
    *   `getFullDialog()`: Returns a payload containing all supported element types.
    *   `getSimpleDialog()`: Returns a minimal payload without elements.
    *   `getUserAndChannelDialog()`: Returns a payload for user/channel selectors.
    *   `getBooleanDialog()`: Returns a payload for boolean inputs.
    *   `getFieldRefreshDialog()`: Returns a payload for dynamic field refresh testing.
    *   `getMultistepStep1Dialog()`, `getMultistepStep2Dialog()`, `getMultistepStep3Dialog()`: Return payloads for multi-step workflows.

## Public API Functions

### Test Orchestration
**Module:** `e2e-tests/cypress/utils/file.js`

*   **`getSortedTestFiles()`**
    *   **Purpose:** Aggregates filtering, inclusion, exclusion, and sorting logic to produce the final ordered list of test files.
    *   **Returns:** `Object` containing `{ sortedFiles, skippedFiles, weightedTestFiles }`.

### Parallel Execution Logic
**Module:** `e2e-tests/cypress/utils/even_distribution.js`

*   **`getTestFilesIdentifier(totalFiles, totalParts, currentPart)`**
    *   **Purpose:** Calculates the range of test files assigned to a specific parallel execution shard.
    *   **Returns:** `Object` containing `{ start, end, count }`.
    *   **Error Handling:** Throws an `Error` if the `currentPart` index is greater than `totalParts`.

## Undetermined Interfaces
The following files exist in the module but were not analyzed, so their interfaces cannot be documented:
*   `e2e-tests/cypress/utils/report.js`
*   `e2e-tests/cypress/utils/dashboard.js`


---

## Summary

# Interfaces Documentation: `e2e-tests/cypress/utils`
