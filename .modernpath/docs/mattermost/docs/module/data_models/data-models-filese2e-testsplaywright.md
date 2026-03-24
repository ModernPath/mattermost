# Data Models: e2e-tests/playwright

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright`

---

This document details the data structures, configuration schemas, and validation rules explicitly defined within the `e2e-tests/playwright` module.

## Overview

The data models in this module primarily consist of configuration objects for the Playwright testing framework, data structures for test reporting and mocking, and strict structural requirements for test specification files enforced via custom linting. The module does not interact with a persistent database; instead, it manages data through JSON/YAML configurations and in-memory structures.

## Data Structures

### Test Reporting Model (`report.webhookgen.js`)
Used to determine the visual representation of test results in external notifications.

| Attribute | Type | Description |
| :--- | :--- | :--- |
| `testResults` | `Array<Object>` | A collection of threshold objects defining reporting logic. |
| `status` | `string` | The status label (e.g., 'Passed', 'Failed'). |
| `priority` | `string` | Notification priority ('none', 'low', 'medium', 'high'). |
| `cutoff` | `number` | The percentage threshold for this status. |
| `color` | `string` | The hex or named color for the notification. |

### Mock Translation Model (`mock_libre_translate.js`)
Defines the structure for simulated translation services.

| Attribute | Type | Description |
| :--- | :--- | :--- |
| `LANGUAGES` | `Array<Object>` | Static list of supported languages. |
| `code` | `string` | ISO language code (e.g., 'en', 'es'). |
| `name` | `string` | Display name of the language. |
| `sourceLanguage` | `string` | Mutable state tracking the current detected language (defaults to 'es'). |

### Internal State Tracking (`script/lint-test-docs.js`)
Used by the custom linter to aggregate validation results across the test suite.

| Attribute | Type | Description |
| :--- | :--- | :--- |
| `results` | `Object` | Accumulator for suite-wide metrics. |
| `results.passed` | `number` | Count of tests meeting all documentation standards. |
| `results.failed` | `number` | Count of tests failing mandatory checks. |
| `results.warnings` | `number` | Count of non-critical validation issues. |
| `results.errors` | `Array` | List of specific validation failure messages. |

## Test Specification "Schema"

The module enforces a specific data structure for `.spec.ts` files through regex-based static analysis in `script/lint-test-docs.js`.

### Entity: Playwright Test Declaration
| Component | Requirement | Validation Rule |
| :--- | :--- | :--- |
| **Title** | Mandatory | Must start with `MM-T` followed by digits (e.g., `MM-T1234`). |
| **JSDoc Block** | Mandatory | Must immediately precede the test declaration. |
| **Objective Tag** | Mandatory | Must include `@objective` in the JSDoc. |
| **Precondition Tag** | Optional | Included for non-default requirements via `@precondition`. |
| **Feature Tag** | Mandatory | Must include a tag object: `{tag: '@feature_name'}`. |
| **Action Comments** | Mandatory | Test body must contain steps marked with `// #`. |
| **Verification Comments** | Mandatory | Test body must contain assertions marked with `// *`. |

## Configuration Schemas

### Playwright Framework (`playwright.config.ts`)
The framework configuration defines the execution environment:

- **Timeouts**: Global test timeout of 60,000ms; expectation timeout of 10,000ms.
- **Retry Policy**: 2 retries in CI environments; 0 retries locally.
- **Project Definitions**:
    - `setup`: Initial environment preparation.
    - `ipad`: WebKit-based emulation for iPad.
    - `chrome`: Chromium-based desktop browser.
    - `firefox`: Firefox-based desktop browser.

### Visual Testing (`.percy.yml`)
- **Version**: API version 2.
- **Upload Strategy**: `defer-uploads: true` (asynchronous screenshot processing).

### Code Style (`.prettierrc.json`)
- **Print Width**: 120 characters.
- **Tab Width**: 4 spaces.
- **Quotes**: Single quotes enabled.
- **Bracket Spacing**: Disabled for object literals.

## Data Relationships

```mermaid
erDiagram
    TEST_SPEC_FILE ||--o{ TEST_DECLARATION : contains
    TEST_DECLARATION ||--|| JSDOC_METADATA : requires
    TEST_DECLARATION ||--o{ TEST_STEP : contains
    
    RESULTS_JSON ||--|| WEBHOOK_PAYLOAD : generates
    SUMMARY_JSON ||--|| WEBHOOK_PAYLOAD : generates
    
    WEBHOOK_PAYLOAD ||--|| STATUS_THRESHOLDS : evaluated_by
```

## External Data Dependencies

The module references the following data files, though their full internal schemas are managed by the Playwright test runner and the shared `@mattermost/playwright-lib`:

1.  **`results/reporter/results.json`**: Read by `report.webhookgen.js` to extract detailed test outcomes.
2.  **`results/summary.json`**: Read by `report.webhookgen.js` for aggregate pass/fail statistics.
3.  **Static Assets**: Discovered at runtime in the `asset/` directory; files ending in `.ts` are excluded from the asset registry.

## Data Validation Rules

1.  **ID Generation (`utils/utils.ts`)**: Random IDs are generated by taking a UUID v4, removing hyphens, and extracting the last $N$ characters (default 7).
2.  **Asset Retrieval (`asset/index.ts`)**: Requesting an asset that does not exist on the filesystem throws an error containing a list of all valid discovered assets.
3.  **Translation Logic (`mock_libre_translate.js`)**: A translation request only returns modified text if the `source` language is different from the `target` language; otherwise, it returns the original string.


---

## Summary

This document details the data structures, configuration schemas, and validation rules explicitly defined within the `e2e-tests/playwright` module.
