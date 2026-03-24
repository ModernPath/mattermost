# Data Models: e2e-tests/playwright/lib/src

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright/lib/src`

---

# Data Models Documentation

## Module Overview
The module `e2e-tests/playwright/lib/src` is an End-to-End (E2E) testing library. From a data structures perspective, this module does not define traditional database schemas, entity relationships, or persistent data models. Instead, it defines **TypeScript interfaces, type aliases, and constant objects** used to structure test configurations, mock browser APIs, and manage transient test data.

The data models defined here are primarily used to:
1.  Type-check test arguments and fixture options.
2.  Configure feature flags and plugin states.
3.  Mock browser APIs (e.g., Notifications).
4.  Define file assets and utility constants.

---

## Data Structures & Type Definitions

This section details the explicit interfaces and types defined within the module.

### 1. Test Execution Types
*Defined in: `e2e-tests/playwright/lib/src/types.ts`*

| Type Name | Kind | Description | Properties/Fields |
| :--- | :--- | :--- | :--- |
| **`TestArgs`** | Interface | Object containing the core arguments passed to test functions. | `page`, `locator`, `browserName`, `viewport` |
| **`ScreenshotOptions`** | Interface | Configuration object controlling how screenshots are captured during tests. | `animations`, `caret`, `clip`, `fullPage`, `mask`, `threshold` |

### 2. Feature Configuration Types
*Defined in: `e2e-tests/playwright/lib/src/autotranslation_helpers.ts`*

| Type Name | Kind | Description | Properties/Fields |
| :--- | :--- | :--- | :--- |
| **`EnableAutotranslationOptions`** | Interface | Defines configuration options for enabling the autotranslation feature. | `mockBaseUrl`, `targetLanguages` |

### 3. Mock API Types
*Defined in: `e2e-tests/playwright/lib/src/mock_browser_api.ts`*

| Type Name | Kind | Description | Properties/Fields |
| :--- | :--- | :--- | :--- |
| **`NotificationData`** | Type Alias | Represents the structure of a captured browser notification. | `title` (string), `NotificationOptions` |

### 4. File & Asset Types
*Defined in: `e2e-tests/playwright/lib/src/file.ts`*

| Type Name | Kind | Description | Properties/Fields |
| :--- | :--- | :--- | :--- |
| **`AvailableFilename`** | Type | A string literal type representing valid filenames available in the common asset directory. | (Specific filenames not listed in analysis) |

### 5. Transient Data Structures
*Defined in: `e2e-tests/playwright/lib/src/ime.ts`*

| Structure | Context | Description | Fields |
| :--- | :--- | :--- | :--- |
| **Decomposed Character** | Return type of `decomposeKorean` | Object representing a Korean character and its components. | `character` (string), `jama?` (string[]) |

---

## Constants & Configuration Data

The module utilizes constant objects to define default values and constraints.

### Default Team Configuration
*Defined in: `e2e-tests/playwright/lib/src/util.ts`*
*   **Name:** `defaultTeam`
*   **Type:** Constant Object (Map)
*   **Fields:** `name`, `displayName`, `type`

### Time Constraints
*Defined in: `e2e-tests/playwright/lib/src/util.ts`*
*   **Name:** `duration`
*   **Type:** Constant Object (Map)
*   **Description:** Defines time duration constants in milliseconds (e.g., `one_sec`, `one_min`).

### Plugin Identifiers
*Defined in: `e2e-tests/playwright/lib/src/constant.ts`*
*   **`appsPluginId`**: String constant (`'com.mattermost.apps'`).
*   **`callsPluginId`**: String constant (`'com.mattermost.calls'`).
*   **`playbooksPluginId`**: String constant (`'playbooks'`).

### Remote User Limits
*Defined in: `e2e-tests/playwright/lib/src/constant.ts`*
*   **`REMOTE_USERS_HOUR_LIMIT_BEGINNING_OF_THE_DAY`**: Numeric constant (6).
*   **`REMOTE_USERS_HOUR_LIMIT_END_OF_THE_DAY`**: Numeric constant (22).

### Validation Patterns
*Defined in: `e2e-tests/playwright/lib/src/util.ts`*
*   **`illegalRe`**: Regular expression for matching illegal characters.
*   **`simpleEmailRe`**: Regular expression for basic email validation.

---

## Persistence Mechanisms

The module does not define database schemas or migrations. However, it implements specific persistence strategies for test state management.

### 1. Browser Storage State
*Location: `e2e-tests/playwright/lib/src/browser_context.ts`*

*   **Mechanism:** The `loginByAPI` function performs an API login and persists the resulting authentication state (cookies, local storage) to the filesystem.
*   **File Naming Convention:** Storage state files are named using a pattern involving: timestamp, login ID, password, optional token, and optional LDAP suffix.
*   **Data Modification:** Before saving, the function sets the `__landingPageSeen__` local storage item to `true` to bypass the landing page in future sessions.

### 2. File System Assets
*Location: `e2e-tests/playwright/lib/src/file.ts`*

*   **Mechanism:** The module reads binary data from the file system to create `File` and `Blob` objects for simulating uploads.
*   **MIME Type Detection:** Uses the `mime-types` library to determine the correct MIME type for files read from disk.

---

## Data Validation & Constraints

While there are no database-level constraints defined, the module enforces business logic and validation rules at runtime.

### License Validation
*Location: `e2e-tests/playwright/lib/src/autotranslation_helpers.ts`*
*   **Rule:** The `hasAutotranslationLicense` function validates that the license SKU short name is either `'entry'` or `'advanced'` to support autotranslation.

### Server Deployment Validation
*Location: `e2e-tests/playwright/lib/src/flag.ts`*
*   **Rule:** The `ensureServerDeployment` function validates that if High Availability (HA) is enabled in the test configuration, the server must have clustering enabled, the correct cluster name, and the exact expected number of nodes.

### Time Constraints
*Location: `e2e-tests/playwright/lib/src/constant.ts`*
*   **Rule:** Remote user calculations are constrained to occur between the hours defined by `REMOTE_USERS_HOUR_LIMIT_BEGINNING_OF_THE_DAY` (06:00) and `REMOTE_USERS_HOUR_LIMIT_END_OF_THE_DAY` (22:00).

### Request Constraints
*Location: `e2e-tests/playwright/lib/src/autotranslation_helpers.ts`*
*   **Rule:** Mock translation server control requests in `setMockSourceLanguage` timeout after 5000ms.

---

## Relationships & Dependencies

### External Type Dependencies
The module relies on external type definitions to shape its internal data handling:
*   **`@mattermost/types/plugins`**: Used in `flag.ts` for plugin state validation.
*   **`@mattermost/types/preferences`**: Used in `global_setup.ts` for saving user preferences.
*   **`@mattermost/types/users`**: Used in `browser_context.ts` and `global_setup.ts` for user authentication and setup.
*   **`@playwright/test`**: Provides base types for `TestArgs` and `ScreenshotOptions`.

### Internal Data Flow
*   **`types.ts`** acts as the central source of truth for test argument types, re-exported via `index.ts`.
*   **`autotranslation_helpers.ts`** consumes configuration objects (`EnableAutotranslationOptions`) to update server state via the client.
*   **`global_setup.ts`** reads server configuration and license data (structures defined externally) to log information and set up the test environment.

---

## Exclusions

The following elements were explicitly searched for but **not found** in the provided file analysis data:
*   **Database Schemas:** No SQL DDL, migration files, or ORM entity definitions (e.g., Prisma, Sequelize, TypeORM models) are present.
*   **Entity Relationships:** No explicit relationships (e.g., foreign keys, `belongsTo`, `hasMany`) are defined in the code.
*   **Caching Strategies:** No caching logic (e.g., Redis, in-memory cache stores) is implemented.
*   **Data Mappers:** No repository patterns or data mappers are present.


---

## Summary

# Data Models Documentation
