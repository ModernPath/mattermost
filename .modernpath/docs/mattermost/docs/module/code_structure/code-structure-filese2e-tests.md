# Code Structure: files/e2e-tests

**Tier:** module
**Angle:** code_structure
**Target:** `files/e2e-tests`

---

# Code Structure Documentation: `files/e2e-tests`

## Module Overview
The `files/e2e-tests` module functions as a documentation and configuration container for the End-to-End (E2E) testing subsystem. Structurally, it serves as the operational manual for the testing infrastructure, defining how tests are configured, executed, and debugged within both local development and CI pipeline environments. The module relies on external tooling (Docker, Make) and internal scripts to orchestrate test execution.

## File Structure
The module currently contains a single documentation file:

*   **`e2e-tests/README.md`**
    *   **Type:** Documentation (Markdown)
    *   **Purpose:** Provides instructions for running, configuring, and debugging E2E tests. It details the required toolchain, environment variable configuration, service dependencies, and procedures for test stressing and result parsing.

## Configuration & Environment Logic
The module utilizes a configuration strategy driven by environment variables and specific file references. The following logic constraints are explicitly defined within the module's documentation:

### Service Dependency Configuration
The configuration of Docker services is conditional based on the scope of tests being run (Smoke vs. Full) and the testing framework used.

*   **Default Behavior:** The `ENABLED_DOCKER_SERVICES` variable defaults to `postgres inbucket` for smoke tests and lightweight startup.
*   **Cypress Full Tests:** Require the full suite of services: `postgres`, `inbucket`, `minio`, `openldap`, `elasticsearch`, `keycloak`.
*   **Playwright Full Tests:** Require a reduced subset of services: `postgres`, `inbucket`.

### Server & Licensing Configuration
*   **Licensing:** The `MM_LICENSE` environment variable is mandatory when the `SERVER` mode is set to `cloud` or when enterprise features are required.
*   **Server Image:** The `SERVER_IMAGE` configuration defaults to the value defined in `.ci/.e2erc` unless explicitly overridden in `.ci/env`.

## Dependency Graph
The module orchestrates dependencies across external tools, internal scripts, and runtime utilities.

### External Dependencies
The module explicitly requires the following external tools and frameworks:
*   **Containerization:** `docker`, `docker-compose`
*   **Build/Task Automation:** `make`
*   **Version Control:** `git`
*   **Data Processing:** `jq`
*   **Runtime Environment:** `node`
*   **Testing Frameworks:** `cypress`, `playwright`

### Internal Dependencies
The documentation references specific internal configuration and script files located outside the immediate module directory:
*   **Configuration:** `.ci/env`, `.ci/.e2erc`
*   **Reporting Scripts:** `.ci/report.*.sh`
*   **Cloud Server Scripts:** `.ci/server.cloud_*.sh`
*   **Test Execution Logic:** `e2e-tests/cypress/run_tests.js`

### Runtime Dependencies
The execution environment relies on standard Unix utilities:
*   `bash`, `coreutils`, `findutils`, `awk`, `sed`, `grep`

## Architectural Patterns
Based on the explicit file analysis, the following patterns are present:

*   **Configuration via Environment Variables:** The system architecture relies on injecting environment variables to control service availability (`ENABLED_DOCKER_SERVICES`), licensing (`MM_LICENSE`), and server configuration (`SERVER_IMAGE`).
*   **Containerization:** The infrastructure is designed around containerized services managed via Docker and Docker Compose to support test isolation and dependency management.


---

## Summary

# Code Structure Documentation: `files/e2e-tests`
