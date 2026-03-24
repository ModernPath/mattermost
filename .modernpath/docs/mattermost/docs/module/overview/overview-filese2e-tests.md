# Overview: files/e2e-tests

**Tier:** module
**Angle:** overview
**Target:** `files/e2e-tests`

---

# Overview: E2E Tests

## Executive Summary
The `files/e2e-tests` module serves as the operational manual for the End-to-End (E2E) testing infrastructure of the Mattermost web client. It addresses the need for standardized setup and execution of automated tests, specifically focusing on local development environments and continuous integration (CI) pipeline debugging. By providing clear instructions on toolchain requirements and service dependencies, this module ensures that developers can validate the web client's functionality across different server modes, including on-premises and cloud configurations.

The value provided by this module lies in its ability to streamline the testing process through containerization and environment variable configuration. It defines the necessary rules for running smoke tests versus full test suites, managing dependencies such as databases and authentication services. This infrastructure supports the validation of enterprise features and facilitates the management of parallel test runs and result parsing via an automation dashboard.

## Business Purpose and Goals
The primary business purpose of this module is to instruct developers on how to run, configure, and debug E2E tests both locally and within CI pipelines. Its goal is to ensure that the testing environment is correctly set up to verify the behavior of the Mattermost web client under various configurations.

## Key Capabilities and Features
Based on the explicit configuration rules and dependencies documented in the codebase, this module provides the following capabilities:

*   **Flexible Test Configuration:** Supports configuration via environment variables to switch between different server modes (on-premises vs. cloud).
*   **Service Dependency Management:** Automatically manages the required service dependencies based on the scope of the test:
    *   **Smoke Tests:** Defaults to lightweight services (`postgres`, `inbucket`).
    *   **Cypress Full Tests:** Requires a comprehensive stack including `postgres`, `inbucket`, `minio`, `openldap`, `elasticsearch`, and `keycloak`.
    *   **Playwright Full Tests:** Requires only `postgres` and `inbucket`.
*   **Enterprise Feature Testing:** Enables the testing of enterprise features through the configuration of the `MM_LICENSE` environment variable.
*   **Test Reporting and Management:** Includes capabilities for test stressing, result parsing, and managing an automation dashboard for parallel test runs.

## Target Audience/Users
*   **Developers:** Responsible for running and debugging tests locally.
*   **QA Engineers:** Responsible for pipeline debugging and validating test results.
*   **CI/CD Systems:** Automated processes that utilize the configuration scripts for pipeline execution.

## Business Domain Context
This module operates within the Software Quality Assurance and Web Client Development domain. It specifically supports the **Mattermost** platform, ensuring the web client functions correctly with various backend services (databases, object storage, LDAP) and licensing models.

## High-Level Architecture
The architecture consists of a containerized testing environment orchestrated via Docker and Make, utilizing Cypress and Playwright as the primary testing frameworks.

```text
+-------------------+     +-----------------------+
|   User / Developer|---->|   Documentation &     |
|                   |     |   Configuration       |
+-------------------+     +----------+------------+
                                      |
                                      v
+-------------------+     +-----------------------+
|   Test Runners    |<----|   Environment Config  |
| (Cypress/Playwright|    | (.ci/env, .e2erc)     |
+-------------------+     +-----------------------+
          |
          v
+-------------------------------------------------------+
|               Containerized Services (Docker)         |
|                                                       |
|  [Smoke Tests]   postgres, inbucket                   |
|                                                       |
|  [Cypress Full]  postgres, inbucket, minio, openldap, |
|                  elasticsearch, keycloak              |
|                                                       |
|  [Playwright Full] postgres, inbucket                 |
+-------------------------------------------------------+
          |
          v
+-------------------+     +-----------------------+
|  Reporting &      |<----|   Pipeline Scripts    |
|  Dashboard        |     |   (.ci/report.*)      |
+-------------------+     +-----------------------+
```

## Technology Stack Summary
The module utilizes the following technologies to enable testing and configuration:

*   **Containerization:** Docker, Docker Compose
*   **Test Automation Frameworks:** Cypress, Playwright
*   **Runtime Environment:** Node.js, Bash
*   **Build & Automation Tools:** Make, Git, JQ (JSON processor)

## Key Metrics or Scale Information
Not determined from available code.


---

## Summary

# Overview: E2E Tests
