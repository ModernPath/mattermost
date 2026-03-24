# Code Structure: e2e-tests/cypress/utils

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/cypress/utils`

---

# Code Structure Documentation: `e2e-tests/cypress/utils`

This document provides an overview of the technical architecture and code organization for the Cypress utility module. This module serves as the support layer for E2E testing, handling test orchestration, artifact management, and data generation.

## Module Overview
The `utils` directory contains a collection of standalone JavaScript modules designed to support the Cypress E2E testing lifecycle. The module is organized into functional areas: test file discovery and filtering, parallelization logic, post-test artifact archival, and test data factories.

## Directory and File Organization

The module consists of the following files:

| File | Responsibility |
| :--- | :--- |
| `file.js` | **Test Orchestration:** Handles discovery, filtering (by tags/metadata), and sorting of test files. |
| `artifacts.js` | **Post-Processing:** Manages the upload of test reports and artifacts to AWS S3. |
| `webhook_utils.js` | **Data Generation:** Factory for creating complex JSON payloads for interactive dialogs and webhooks. |
| `even_distribution.js` | **Parallelization:** Implements algorithms to split test suites into balanced chunks for parallel execution. |
| `even_distribution.test.js` | **Unit Testing:** Validates the distribution logic in `even_distribution.js`. |
| `constants.js` | **Configuration:** Centralizes file system paths for reports and test results. |
| `report.js` | *Analysis pending - file content not fully processed.* |
| `dashboard.js` | *Analysis pending - file content not fully processed.* |

## Architectural Patterns and Decisions

### 1. Test Discovery and Filtering Pipeline (`file.js`)
The module employs a **Filtering Pipeline** and **Strategy Pattern** to determine which tests to run. 
- **Shell Integration:** Uses `shelljs` to execute `find` and `grep` commands for recursive file discovery.
- **Metadata-Driven Selection:** Tests are selected or skipped based on metadata tags (e.g., `@smoke`, `@regression`) and environment context (platform, browser, headless mode).
- **Weighting Strategy:** Implements a weighting system to prioritize specific tests (running critical tests first or last).

### 2. Factory and Builder Patterns (`webhook_utils.js`)
To manage complex JSON structures for Mattermost interactive dialogs, the module uses:
- **Factory Functions:** Functions like `createDialog` and `createElement` encapsulate the creation of nested objects.
- **Configuration Objects:** A central `DIALOG_CONFIGS` registry stores predefined templates (full, simple, multi-step) to streamline test setup.

### 3. Parallelization Logic (`even_distribution.js`)
- **Generator Pattern:** Uses a JavaScript generator (`distributeItems`) to yield item counts per partition.
- **Balanced Distribution:** Ensures the remainder of items is spread across the first $n$ partitions to maintain a maximum difference of 1 item between runners.

### 4. Asynchronous Artifact Management (`artifacts.js`)
- **Promise-based Flow:** Orchestrates file discovery and AWS S3 uploads using Promises.
- **Parallel Processing:** Utilizes `async.eachOfLimit` to perform concurrent uploads while respecting a concurrency limit.

## Dependency Graph

The following diagram illustrates the internal and external dependencies identified in the module:

```mermaid
graph TD
    subgraph External_Dependencies
        AWS_SDK["@aws-sdk/client-s3"]
        SHELLJS["shelljs"]
        LODASH["lodash (intersection/without)"]
        YARGS["yargs"]
        CHALK["chalk"]
        ASYNC["async"]
    end

    subgraph Utils_Module
        FILE_JS["file.js"]
        ARTIFACTS_JS["artifacts.js"]
        CONSTANTS_JS["constants.js"]
        EVEN_DIST["even_distribution.js"]
        WEBHOOK_UTILS["webhook_utils.js"]
        EVEN_DIST_TEST["even_distribution.test.js"]
    end

    ARTIFACTS_JS --> CONSTANTS_JS
    EVEN_DIST_TEST --> EVEN_DIST
    FILE_JS --> SHELLJS
    FILE_JS --> LODASH
    FILE_JS --> YARGS
    ARTIFACTS_JS --> AWS_SDK
    ARTIFACTS_JS --> ASYNC
```

## Key Components and Responsibilities

### Test Orchestration (`file.js`)
- **`getSortedTestFiles`**: The primary entry point for the test runner to obtain the final ordered list of test files.
- **`getSkippedFiles`**: Logic to exclude tests based on environment constraints (e.g., skipping specific tests on Firefox or mobile).
- **`getWeightedFiles`**: Assigns sort weights to files based on metadata.

### Artifact Archival (`artifacts.js`)
- **`saveArtifacts`**: Orchestrates the upload of Mochawesome reports. It constructs S3 paths using the pattern `{BUILD_ID}-{BRANCH}-{BUILD_TAG}`.
- **MIME Type Handling**: Uses `mime-types` to ensure correct `Content-Type` headers are set during S3 upload.

### Webhook Payload Factory (`webhook_utils.js`)
- **`getFullDialog` / `getSimpleDialog`**: Exported functions that return pre-configured payloads for different test scenarios.
- **`createElement`**: A flexible builder for form elements supporting `text`, `select`, `bool`, and other types.

### Distribution Logic (`even_distribution.js`)
- **`getTestFilesIdentifier`**: Calculates `{start, end, count}` for a specific partition (e.g., Part 1 of 8).

## Build Configuration and Tooling
- **Language:** JavaScript (ES6+ features like Template Literals, Spread Operator, and Generators are used).
- **Environment:** Relies on `process.env` for AWS credentials and `process.argv` for CLI-based test filtering.
- **External Utilities:** 
    - `fs` and `path` for filesystem operations.
    - `dotenv` for environment variable management.
    - `recursive-readdir` for deep file discovery in reports.


---

## Summary

# Code Structure Documentation: `e2e-tests/cypress/utils`
