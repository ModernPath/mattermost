# Code Structure: e2e-tests/cypress

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/cypress`

---

# Code Structure Documentation: `e2e-tests/cypress`

## Overview
This module serves as the technical foundation for End-to-End (E2E) testing using the Cypress framework. It is organized as a Node.js-based subsystem containing orchestration scripts, mock servers, reporting pipelines, and configuration files. The architecture supports both Continuous Integration (CI) workflows via a Test Automation Dashboard and local execution via CLI tools.

**Module Type:** Core  
**Primary Languages:** JavaScript, TypeScript, JSON  
**Total Files Analyzed:** 11

---

## Directory Structure
Based on the import paths and file locations analyzed, the module is organized into the following structure:

```text
e2e-tests/cypress
├── utils/                      # (Inferred from internal dependencies)
│   ├── dashboard.js            # Dashboard API interaction logic
│   ├── report.js               # Report generation logic
│   ├── file.js                 # File system utilities
│   ├── constants.js            # Shared constants
│   ├── even_distribution.js    # Logic for test distribution
│   ├── artifacts.js            # Artifact handling logic
│   ├── test_cases.js           # Test case management logic
│   └── webhook_utils.js        # Webhook utility functions
├── tests/
│   └── plugins/
│       ├── index.js            # Cypress plugin entry point
│       └── post_message_as.js  # Plugin for posting messages
├── cypress.config.ts           # Cypress framework configuration
├── generate_test_cycle.js      # Test cycle generation entry point
├── run_test_cycle.js           # CI test orchestration controller
├── run_tests.js                # CLI test execution engine
├── save_report.js              # Post-test reporting pipeline
├── webhook_serve.js            # Mock HTTP server for webhooks/OAuth
├── package.json                # NPM dependencies and scripts
├── package-lock.json           # Dependency lockfile
├── tsconfig.json               # TypeScript compiler configuration
├── reporter-config.json        # Mocha/JUnit reporter settings
└── README-Subpath.md           # Documentation for subpath testing
```

---

## Key Components & Responsibilities

### 1. Orchestration & Execution Layer

#### `run_test_cycle.js`
*   **Role:** CI Test Orchestration Controller.
*   **Responsibilities:** Manages the E2E test lifecycle in CI by fetching specs from a Test Automation Dashboard, executing Cypress, and recording results.
*   **Key Functions:**
    *   `runSpec`: Recursively orchestrates the test cycle until completion.
    *   `runSpecFragment`: Fetches a spec, executes it, and determines continuation logic.
    *   `runCypressTest`: Executes a specific spec file with browser/headless config.
    *   `saveResult`: Processes results, uploads screenshots, and sends data to the dashboard.
*   **Patterns:** Recursive Execution, Retry Pattern (up to 5 retries for dashboard errors).

#### `run_tests.js`
*   **Role:** CLI Test Execution Engine.
*   **Responsibilities:** Executes Cypress tests based on CLI arguments (filtering, grouping, stress testing). Aggregates pass/fail counts and writes environment data.
*   **Key Functions:**
    *   `runTests`: Main iterator over test files; handles parallel execution and stress testing loops.
    *   `printMessage`: Logs progress to console.
*   **Patterns:** CLI Script, Stress Testing (repeating specs), Parallel Execution.

#### `generate_test_cycle.js`
*   **Role:** Test Cycle Generator.
*   **Responsibilities:** Prepares the test execution plan by filtering/sorting files based on metadata and registers the cycle with the external dashboard.
*   **Key Functions:**
    *   `main`: Retrieves sorted test files and registers them with the dashboard service.
*   **Patterns:** Service Integration, Environment Configuration.

### 2. Mocking & Infrastructure Layer

#### `webhook_serve.js`
*   **Role:** Mock HTTP Server (Express).
*   **Responsibilities:** Simulates backend endpoints for slash commands, dialogs, message menus, and OAuth 2.0 flows to isolate E2E tests.
*   **Key Functions:**
    *   `doSetup`: Configures base URLs and credentials.
    *   `getStartOAuth` / `getCompleteOauth`: Manages OAuth flow state.
    *   `onDialogRequest` (variants): Handles opening various types of interactive dialogs.
    *   `onDynamicSelectSource`: Provides filtered options for dynamic select fields.
*   **Patterns:** Mock Server, REST API, OAuth 2.0.

### 3. Reporting & Post-Processing Layer

#### `save_report.js`
*   **Role:** Reporting Pipeline Facade.
*   **Responsibilities:** Consolidates JSON reports, generates HTML/summary reports, uploads artifacts to AWS S3, and integrates with Test Management (TM4J).
*   **Key Functions:**
    *   `saveReport`: Orchestrates report merging, uploading, and notifications.
*   **Patterns:** Pipeline, Facade.

### 4. Configuration Layer

#### `cypress.config.ts`
*   **Role:** Cypress Runner Configuration.
*   **Responsibilities:** Defines global settings (browser security, retries, video), environment variables for services (DB, LDAP, MinIO), and plugin integration.
*   **Key Functions:**
    *   `setupNodeEvents`: Loads custom plugins from `./tests/plugins/index.js`.

#### `tsconfig.json`
*   **Role:** TypeScript Configuration.
*   **Responsibilities:** Configures compilation options (`esnext` target), type definitions for Cypress/plugins, and module resolution.

#### `reporter-config.json`
*   **Role:** Reporter Strategy Configuration.
*   **Responsibilities:** Enables `mocha-junit-reporter` (XML) and `mochawesome` (JSON) with specific output directories and naming conventions.

---

## Architectural Patterns & Code Logic

### Execution Patterns
*   **Recursive Orchestration:** `run_test_cycle.js` utilizes a recursive pattern in `runSpec` and `runSpecFragment` to process test specifications sequentially until a completion flag is returned by the dashboard.
*   **Retry Logic:** Dashboard connection errors in `run_test_cycle.js` trigger a recursive retry mechanism (max 5 retries) within `runSpecFragment`.
*   **Sequential vs. Parallel:** `run_tests.js` supports both sequential execution and parallel parts execution based on CLI arguments.

### Data Handling Constraints
*   **Text Truncation:** `run_test_cycle.js` implements a `trimToMaxLength` function enforcing a 5000-character limit on error messages and code frames.
*   **Stateful Mocking:** `webhook_serve.js` maintains in-memory state for OAuth tokens and base URLs to simulate authenticated sessions.
*   **Environment Isolation:** `run_tests.js` writes `environment.json` only once during the first test file execution.

### Dependency Injection
*   **Plugin System:** `cypress.config.ts` extends functionality via `setupNodeEvents`, importing logic from `./tests/plugins/index.js`.
*   **Utility Abstraction:** Core scripts (`run_test_cycle.js`, `run_tests.js`, `save_report.js`) delegate specific concerns (file I/O, dashboard API, artifact handling) to the `utils/` directory.

---

## Dependency Graph

The following diagram illustrates the relationships between the main entry points and their dependencies based on the analyzed code.

```mermaid
graph TD
    subgraph "Entry Points & Orchestration"
        GTC[generate_test_cycle.js]
        RTC[run_test_cycle.js]
        RT[run_tests.js]
        SR[save_report.js]
        WS[webhook_serve.js]
    end

    subgraph "Configuration"
        CC[cypress.config.ts]
        PC[package.json]
        TS[tsconfig.json]
        RC[reporter-config.json]
    end

    subgraph "Internal Utils (Inferred)"
        UD[./utils/dashboard]
        UR[./utils/report]
        UF[./utils/file]
        UC[./utils/constants]
        UA[./utils/artifacts]
        UTC[./utils/test_cases]
        UED[./utils/even_distribution]
        UWU[./utils/webhook_utils]
    end

    subgraph "Test Plugins (Inferred)"
        PI[./tests/plugins/index.js]
        PPM[./tests/plugins/post_message_as]
    end

    subgraph "External Dependencies"
        Cypress[cypress]
        Express[express]
        AWS[@aws-sdk/client-s3]
        Mocha[mocha]
        Yargs[yargs]
        Dotenv[dotenv]
    end

    %% Relationships
    GTC --> UD
    GTC --> UF
    GTC --> Dotenv

    RTC --> UD
    RTC --> UR
    RTC --> UC
    RTC --> Cypress
    RTC --> Dotenv

    RT --> UF
    RT --> UED
    RT --> UR
    RT --> UC
    RT --> Cypress
    RT --> Yargs

    SR --> UR
    SR --> UA
    SR --> UC
    SR --> UTC
    SR --> Mocha

    WS --> UWU
    WS --> PPM
    WS --> Express

    CC --> PI
    CC --> Cypress

    %% External Libs
    PC --> Cypress
    PC --> AWS
    PC --> Express
    PC --> Mocha
```

---

## Entry Points

| File | Context | Purpose |
| :--- | :--- | :--- |
| `generate_test_cycle.js` | CI Pipeline | Generates and registers a test cycle on the Test Automation Dashboard. |
| `run_test_cycle.js` | CI Pipeline | Executes tests by fetching specs from the Dashboard and reporting back. |
| `run_tests.js` | CLI / Local | Executes tests based on CLI filters, supports stress testing and parallel runs. |
| `webhook_serve.js` | Test Environment | Starts the mock Express server to handle webhook/OAuth requests. |
| `save_report.js` | CI Pipeline | Post-processing step to merge reports and upload artifacts. |
| `cypress.config.ts` | Framework | Entry point for the Cypress test runner configuration. |

---

## External Dependencies

The module relies on the following key external libraries (extracted from `package.json` and file analysis):

*   **Testing Framework:** `cypress`, `mocha`, `chai`, `@testing-library/cypress`.
*   **Server/Mocking:** `express`, `axios`, `client-oauth2`.
*   **Reporting:** `mochawesome`, `mochawesome-merge`, `mochawesome-report-generator`, `mocha-junit-reporter`.
*   **Cloud/Storage:** `@aws-sdk/client-s3`, `@aws-sdk/lib-storage`.
*   **Utilities:** `chalk` (console coloring), `yargs` (CLI parsing), `dotenv` (environment variables), `dayjs` (date manipulation).
*   **Code Quality:** `eslint` (with TypeScript and Cypress plugins), `typescript`.
*   **Internal Libraries:** `@mattermost/client`, `@mattermost/types`.


---

## Summary

# Code Structure Documentation: `e2e-tests/cypress`
