# Interfaces: files/e2e-tests

**Tier:** module
**Angle:** interfaces
**Target:** `files/e2e-tests`

---

# Interfaces Documentation: `files/e2e-tests`

## Overview
The `files/e2e-tests` module acts as a documentation container for the End-to-End (E2E) testing infrastructure. Based on the provided file analysis, this module does not define application-level APIs (REST/GraphQL), network protocols, or service endpoints. Instead, it exposes a **Configuration Interface** via environment variables that controls the behavior, dependencies, and execution context of the E2E test runner.

## Configuration Interface
The primary interface defined in this module is the set of environment variables used to configure the test environment and service dependencies.

### Environment Variables

| Variable | Type | Description & Constraints |
| :--- | :--- | :--- |
| `ENABLED_DOCKER_SERVICES` | String | Controls which containerized services are launched. <br> - **Default:** `'postgres inbucket'` (used for smoke tests). <br> - **Cypress Full Tests:** Requires `'postgres, inbucket, minio, openldap, elasticsearch, keycloak'`. <br> - **Playwright Full Tests:** Requires `'postgres, inbucket'`. |
| `MM_LICENSE` | String | License configuration. <br> - **Constraint:** Required for enterprise features and when the `SERVER` variable is set to `cloud`. |
| `SERVER_IMAGE` | String | Defines the Docker image for the server under test. <br> - **Default:** Defaults to the value found in `.ci/.e2erc` if not specified in `.ci/env`. |

## Toolchain & Script Integration Points
The module defines integration points with specific external CLI tools and internal scripts required to execute the testing infrastructure.

### External Tool Dependencies
The test environment interfaces with the following external tools:
*   **Containerization:** `docker`, `docker-compose`
*   **Build & Task Runners:** `make`, `node`
*   **Test Frameworks:** `cypress`, `playwright`
*   **Utilities:** `git`, `jq`

### Internal Script Dependencies
The module integrates with the following internal scripts and configuration files:
*   **Configuration:** `.ci/env`, `.ci/.e2erc`
*   **Reporting:** `.ci/report.*.sh`
*   **Cloud Server Setup:** `.ci/server.cloud_*.sh`
*   **Test Execution:** `e2e-tests/cypress/run_tests.js`

## Network Protocols & APIs
*   **REST/GraphQL APIs:** Not defined in the provided documentation.
*   **WebSocket Protocols:** Not defined in the provided documentation.
*   **Event Systems (PubSub):** Not defined in the provided documentation.
*   **External Service Integrations (HTTP Clients):** Not defined in the provided documentation (service dependencies are managed via Docker configuration, not explicit HTTP client code in this file).

## Error Handling & Status Codes
*   **Error Handling:** Not applicable (Documentation file).
*   **Status Codes:** Not defined in the provided documentation.


---

## Summary

# Interfaces Documentation: `files/e2e-tests`
