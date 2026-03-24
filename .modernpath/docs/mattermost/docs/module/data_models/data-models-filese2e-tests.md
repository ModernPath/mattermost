# Data Models: files/e2e-tests

**Tier:** module
**Angle:** data_models
**Target:** `files/e2e-tests`

---

# Data Models Documentation: `files/e2e-tests`

## Overview
Based on the provided file analysis, the module `files/e2e-tests` does not contain explicit definitions for data models, database schemas, entity relationships, or persistence mechanisms. The module consists entirely of a single Markdown documentation file (`README.md`) focused on the operational setup and execution of End-to-End (E2E) tests.

While no persistent data structures are defined, the documentation specifies **configuration data** constraints required for the test infrastructure.

## Configuration Data
The following data points are defined as environment variables within the business rules of the documentation. These control the behavior and dependencies of the testing environment but are not persistent database entities.

| Variable Name | Type/Constraint | Description |
| :--- | :--- | :--- |
| `ENABLED_DOCKER_SERVICES` | String | Defaults to `'postgres inbucket'` for smoke tests. <br> **Constraints:** <br> - Full Cypress tests require: `postgres, inbucket, minio, openldap, elasticsearch, keycloak`. <br> - Full Playwright tests require: `postgres, inbucket`. |
| `MM_LICENSE` | String | **Constraint:** Required for enterprise features and when the `SERVER` variable is set to `cloud`. |
| `SERVER_IMAGE` | String | **Constraint:** Defaults to the value found in `.ci/.e2erc` if not specified in `.ci/env`. |

## Referenced Data Files
The documentation references internal configuration files that act as data sources for the test infrastructure. However, the schemas or contents of these files are not provided in the analysis data.

*   **`.ci/env`**: Referenced as a location for specifying the `SERVER_IMAGE`.
*   **`.ci/.e2erc`**: Referenced as the default source for the `SERVER_IMAGE` value.

## Summary
*   **Database Schemas:** Not determined from available code.
*   **Entity Definitions:** Not determined from available code.
*   **Relationships:** Not determined from available code.
*   **Validation Rules:** No data validation logic present; only configuration constraints for environment variables.


---

## Summary

# Data Models Documentation: `files/e2e-tests`
