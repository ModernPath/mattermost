# Use Cases: e2e-tests/cypress/utils

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/cypress/utils`

---

This documentation describes the user workflows and business processes implemented within the `e2e-tests/cypress/utils` module. This module primarily supports the workflows of **QA Engineers and Developers** interacting with the E2E testing infrastructure.

## Overview
The utilities in this module facilitate the orchestration, execution, and reporting phases of the automated testing lifecycle. Key processes include dynamic test file selection, parallel execution distribution, simulation of interactive webhook components, and automated artifact management.

## User Roles and Personas
*   **Not explicitly defined in code:** The module does not contain role-based access control or user permission logic. It is intended for use by technical staff managing the CI/CD pipeline and test suites.

## Key User Journeys & Workflows

### 1. Dynamic Test Suite Orchestration
Users (via CLI arguments or CI configuration) can define exactly which tests should run based on environmental context or specific metadata.

*   **Filtering by Metadata:** Users can trigger tests associated with specific tags such as `@smoke` or `@regression` using `getFilesByMetadata`.
*   **Environment-Specific Execution:** The system automatically identifies and skips files that are incompatible with the current platform, browser, or headless mode via `getSkippedFiles`.
*   **Prioritized Testing:** Users can influence the execution order by weighting specific files to run first or last using `getWeightedFiles`.
*   **Inclusion/Exclusion Logic:** Users can explicitly include or exclude files based on "stage" and "group" metadata flags, including support for inverted selection (excluding specific groups).

### 2. Parallel Test Execution (Sharding)
To reduce total execution time in CI environments, users can distribute the test load across multiple parallel runners.

*   **Even Distribution:** The system calculates a balanced workload for each runner using `getTestFilesIdentifier`. For example, if 410 files are split across 8 parts, the system ensures a distribution (e.g., 52 files for some, 51 for others) where the difference between runners is at most one file.
*   **Partitioning:** Each parallel runner identifies its specific subset of files (start index, end index, and count) to ensure no overlapping execution.

### 3. Simulating Interactive Webhook Workflows
This workflow allows developers to test Mattermost's interactive dialog and form capabilities by generating the necessary JSON payloads.

*   **Dialog Construction:** Users can generate payloads for various interactive elements including text inputs, select menus, and boolean toggles using `createDialog` and `createElement`.
*   **Multi-Step Form Simulation:** The module supports complex user journeys involving sequential forms, such as `getMultistepStep1Dialog` and `getMultistepStep2Dialog`.
*   **Component Testing:** Specific workflows exist for testing specialized selectors, such as user and channel pickers (`getUserAndChannelDialog`) and dynamic field refreshes (`getFieldRefreshDialog`).

### 4. Automated Post-Test Reporting & Archival
Once test execution is complete, the system handles the archival of results for review.

*   **Artifact Upload:** The system automatically discovers Mochawesome reports and uploads them to an AWS S3 bucket via `saveArtifacts`.
*   **Standardized Storage:** Artifacts are organized in S3 using a structured path: `{BUILD_ID}-{BRANCH}-{BUILD_TAG}`.
*   **Report Accessibility:** Upon successful upload, the system generates and returns a direct link to the HTML report for stakeholder review.

## Business Process Flows

### Test Selection and Execution Flow
1.  **Discovery:** `findFiles` scans the directory for test files.
2.  **Filtering:** `getBaseTestFiles` applies stage/group filters.
3.  **Refinement:** `getSkippedFiles` removes tests incompatible with the current browser/platform.
4.  **Ordering:** `getSortedTestFiles` applies weights and sorting strategies.
5.  **Partitioning:** `getTestFilesIdentifier` (if in a parallel environment) assigns a subset of the sorted list to the current runner.

### Artifact Archival Flow
1.  **Detection:** `getFiles` recursively scans the report directory.
2.  **Validation:** `saveArtifacts` checks for required AWS credentials (`S3_BUCKET`, `ACCESS_KEY_ID`, `SECRET_ACCESS_KEY`).
3.  **Concurrency:** Files are uploaded in parallel using `async.eachOfLimit`.
4.  **Metadata Assignment:** Each file is assigned a `Content-Type` and `Charset` based on its MIME type.
5.  **Completion:** A success status and report link are generated.

## Edge Cases and Error Handling
*   **Missing AWS Credentials:** The `saveArtifacts` function explicitly checks for S3 credentials and will fail the upload process if they are missing.
*   **Invalid Partitioning:** The `getTestFilesIdentifier` function throws an error if a user requests a partition index (PART) that exceeds the total number of partitions (OF).
*   **MIME Type Handling:** The system uses `mime-types` to ensure that uploaded artifacts are correctly interpreted by web browsers when accessed from S3.
*   **Default Form Behavior:** Form elements are treated as "required" by default unless the `optional` flag is explicitly set in the configuration.
*   **Dialog Cancellation:** Dialogs are configured by default to notify the system upon user cancellation (`notify_on_cancel: true`).

## Common Usage Patterns
*   **Factory Pattern:** Extensively used in `webhook_utils.js` to create standardized JSON payloads for different testing scenarios.
*   **Filtering Pipeline:** Used in `file.js` to transform a master list of files into a specific execution queue based on multiple criteria (tags, environment, weights).
*   **Table-Driven Testing:** Demonstrated in `even_distribution.test.js`, where multiple distribution scenarios (different file counts and runner counts) are tested using a data array.


---

## Summary

This documentation describes the user workflows and business processes implemented within the `e2e-tests/cypress/utils` module. This module primarily supports the workflows of **QA Engineers and Developers** interacting with the E2E testing infrastructure.
