# Use Cases: files/e2e-tests

**Tier:** module
**Angle:** use_cases
**Target:** `files/e2e-tests`

---

# Use Cases Documentation: files/e2e-tests

## Module Overview
This module provides the operational documentation for the End-to-End (E2E) testing infrastructure of the Mattermost web client. It serves as a manual for configuring the test environment, executing tests, and managing test results. The module defines the workflows for setting up dependencies (such as databases and mock services) via Docker and configuring environment variables to support different server modes (on-premise vs. cloud) and test frameworks (Cypress vs. Playwright).

## User Roles and Personas
*   **Status:** Not explicitly defined in code (no RBAC or authentication logic found in the documentation).
*   **Inferred Context:** Based on the module purpose, the workflows are intended for **Developers** or **QA Engineers** responsible for executing and debugging tests.

## Key User Workflows

### 1. Running E2E Tests Locally
Users execute tests in a local development environment to verify functionality before merging changes.

*   **Workflow Description:** The user configures the environment using specific environment variables and utilizes Docker and Make to spin up required services and execute the test suite.
*   **Configuration Logic:**
    *   **Smoke Tests:** The system defaults `ENABLED_DOCKER_SERVICES` to `postgres inbucket` for lightweight startup.
    *   **Cypress Full Tests:** The user must enable all services: `postgres`, `inbucket`, `minio`, `openldap`, `elasticsearch`, and `keycloak`.
    *   **Playwright Full Tests:** The system requires only `postgres` and `inbucket` services.
*   **Server Configuration:** The user determines the server image source. If not specified in `.ci/env`, the system defaults to the value found in `.ci/.e2erc`.

### 2. Configuring Cloud and Enterprise Environments
Users configure the test environment to validate enterprise features or cloud-specific deployments.

*   **Workflow Description:** The user sets specific environment variables to trigger enterprise or cloud modes during test execution.
*   **Business Rules:**
    *   The `MM_LICENSE` environment variable is mandatory when the `SERVER` mode is set to `cloud`.
    *   The `MM_LICENSE` environment variable is required to enable enterprise features during testing.

### 3. Debugging Pipeline Issues
Users replicate and debug failures occurring in Continuous Integration (CI) pipelines.

*   **Workflow Description:** The user utilizes the documented setup to mirror the pipeline environment locally. This involves configuring the same toolchain (Docker, Make, Git, jq, Node) and service dependencies used in the automated pipeline.

### 4. Test Stressing and Result Parsing
Users perform stress testing on the system and analyze the output.

*   **Workflow Description:**
    *   **Stress Testing:** The user follows specific instructions provided in the documentation to execute stress tests.
    *   **Result Parsing:** The user utilizes the documented methods (referenced via `.ci/report.*.sh` dependencies) to parse test results.

### 5. Managing the Automation Dashboard
Users interact with the automation dashboard to monitor parallel test runs.

*   **Workflow Description:** The user manages the automation dashboard to view the status and results of parallel test executions.

## Business Rules & Constraints
The following constraints govern the configuration and execution of the E2E testing workflows:

1.  **Service Dependency Rule:**
    *   *Condition:* Running Cypress full tests.
    *   *Constraint:* Must enable `postgres`, `inbucket`, `minio`, `openldap`, `elasticsearch`, and `keycloak`.
2.  **Service Dependency Rule:**
    *   *Condition:* Running Playwright full tests.
    *   *Constraint:* Must enable only `postgres` and `inbucket`.
3.  **Service Dependency Rule:**
    *   *Condition:* Running smoke tests or lightweight startup.
    *   *Constraint:* Defaults to `postgres` and `inbucket` via `ENABLED_DOCKER_SERVICES`.
4.  **Licensing Rule:**
    *   *Condition:* `SERVER` is set to `cloud` OR enterprise features are needed.
    *   *Constraint:* `MM_LICENSE` environment variable must be set.
5.  **Configuration Fallback Rule:**
    *   *Condition:* `SERVER_IMAGE` is not specified in `.ci/env`.
    *   *Constraint:* System defaults to the value defined in `.ci/.e2erc`.

## Dependencies
The execution of these workflows relies on the following tools and internal scripts:

*   **Toolchain:** `docker`, `docker-compose`, `make`, `git`, `jq`, `node`, `bash`, `coreutils`, `findutils`, `awk`, `sed`, `grep`.
*   **Testing Frameworks:** `cypress`, `playwright`.
*   **Internal Scripts:**
    *   `.ci/env` (Configuration)
    *   `.ci/.e2erc` (Configuration defaults)
    *   `.ci/report.*.sh` (Result parsing)
    *   `.ci/server.cloud_*.sh` (Cloud server setup)
    *   `e2e-tests/cypress/run_tests.js` (Test execution logic)


---

## Summary

# Use Cases Documentation: files/e2e-tests
