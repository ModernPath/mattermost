# Data Models: e2e-tests/cypress/utils

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/cypress/utils`

---

This document details the data structures, schemas, and persistence logic within the `e2e-tests/cypress/utils` module, as evidenced by the provided file analysis.

## Overview
The data models in this module primarily focus on in-memory structures for test orchestration, JSON payload factories for webhook testing, and configuration schemas for artifact storage. There are no traditional database schemas (SQL/NoSQL) defined in this module; instead, it manages data through structured objects, constants, and external storage path conventions.

## In-Memory Data Structures

### 1. Test Selection & Weighting Objects
Used in `file.js` to manage the discovery and ordering of Cypress test files.

| Structure | Source File | Description |
| :--- | :--- | :--- |
| `testFilesObject` | `file.js` | A master list or object mapping file paths to their metadata/status during the filtering process. |
| `weightedTestFiles` | `file.js` | A mapping of file paths to numerical weights, used to prioritize critical tests (e.g., smoke tests) in the execution queue. |
| `removedFiles` | `file.js` | An array of file paths excluded from the current run based on platform, browser, or "stage" metadata. |

### 2. Partitioning Metadata
Defined in `even_distribution.js` to facilitate parallel test execution.

*   **Partition Identifier Object**:
    *   `start`: (Integer) The starting index of the test file array for a specific shard.
    *   `end`: (Integer) The ending index for the shard.
    *   `count`: (Integer) The total number of files assigned to the shard.

### 3. Webhook & Dialog Configurations
Defined in `webhook_utils.js`, the `DIALOG_CONFIGS` constant acts as a registry for predefined interactive UI components.

*   **Dialog Payload Structure**:
    *   `callback_id`: Unique identifier for the dialog.
    *   `title`: Display title.
    *   `elements`: Array of Element Objects.
    *   `submit_label`: Defaults to "Submit".
    *   `notify_on_cancel`: Boolean (defaults to `true`).
*   **Element Object Structure**:
    *   `type`: (e.g., `text`, `select`, `bool`).
    *   `name`: Field name.
    *   `label`: Display label.
    *   `optional`: Boolean (defaults to `false`).

## Data Schemas & Persistence

### 1. Artifact Storage Schema (AWS S3)
`artifacts.js` defines the naming convention and metadata requirements for persisting test reports to AWS S3.

*   **S3 Key Pattern**: `{BUILD_ID}-{BRANCH}-{BUILD_TAG}`
    *   *Constraint*: Dots in version strings or branch names are replaced by dashes.
*   **Metadata**:
    *   `Content-Type`: Derived from the file's MIME type (e.g., `text/html`, `application/json`).
    *   `Charset`: Set based on file type.
*   **Required Environment Variables**:
    *   `S3_BUCKET`
    *   `ACCESS_KEY_ID`
    *   `SECRET_ACCESS_KEY`

### 2. File System Path Constants
`constants.js` centralizes the locations for test-related data persistence on the local file system.

| Constant | Description |
| :--- | :--- |
| Test Results Path | Root directory for raw test outputs. |
| Mochawesome Reports Path | Directory for generated HTML/JSON reports. |
| AD Cycle Data Files | Path for Active Directory related test cycle data. |

## Data Validation Rules

Based on the logic in `even_distribution.js` and `webhook_utils.js`:

*   **Partition Validation**: The requested partition index (`PART`) must not exceed the total number of partitions (`OF`).
*   **Form Requirement**: Form elements are treated as "Required" by default unless the `optional` flag is explicitly set to `true`.
*   **Distribution Logic**: When splitting test files, the remainder must be distributed across the first $n$ partitions to ensure the difference in file count between any two partitions is no greater than 1.

## Relationships
The module establishes implicit relationships between test files and environment metadata:

*   **File-to-Metadata**: Test files are associated with tags (e.g., `@smoke`, `@regression`) and environment constraints (e.g., `platform`, `browser`, `headless`).
*   **Build-to-Artifact**: A specific CI build (identified by `BUILD_ID`, `BRANCH`, and `BUILD_TAG`) is mapped to a unique directory structure in S3.


---

## Summary

This document details the data structures, schemas, and persistence logic within the `e2e-tests/cypress/utils` module, as evidenced by the provided file analysis.
