# Code Structure: e2e-tests/playwright/lib/src/server

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib/src/server`

---

# Technical Architecture & Code Organization: `e2e-tests/playwright/lib/src/server`

This module serves as the server-side utility layer for the Playwright E2E testing suite. It provides a centralized set of tools for managing server state, authenticating API clients, generating test data, and configuring server environments.

## Directory & File Organization

The module is organized into a flat structure within the `server` directory, utilizing a barrel pattern for its primary entry point.

### Core Files and Roles
- **`index.ts`**: The module's barrel file. It re-exports utilities from all other files in the directory, providing a unified API for test scripts.
- **`client.ts`**: Manages the lifecycle of the Mattermost API client (`Client4`). It includes logic for authentication and caching client instances to prevent redundant logins.
- **`init.ts`**: Orchestrates the high-level test environment setup, including admin authentication, server configuration resets, and the creation of initial teams and users.
- **`default_config.ts`**: Defines the baseline server configuration for on-premise testing. It uses deep merging to apply test-specific overrides (e.g., relaxing password requirements) to standard server defaults.
- **`user.ts`, `team.ts`, `channel.ts`, `post.ts`**: These files act as factories for their respective entities. They handle both the generation of random data objects and the execution of API calls to persist these entities on the server.
- **`abac_helpers.ts`**: Contains specialized helpers for testing Attribute-Based Access Control, combining Playwright UI automation with API calls.
- **`plugin.ts`**: Provides a facade for managing Mattermost plugins, including status checks and idempotent installation/activation.

## Architectural Patterns

### 1. Factory Pattern
The module extensively uses the Factory pattern to generate test data.
- **Data Factories**: `createRandomUser`, `createRandomTeam`, `createRandomChannel`, and `createRandomPost` generate valid data objects with randomized fields (often using suffixes) to ensure uniqueness during parallel test execution.
- **API Factories**: `createNewUserProfile` and `createNewTeam` wrap the data generation and the `Client4` API calls into single operations.

### 2. Facade Pattern
- **Plugin Management**: `plugin.ts` abstracts complex plugin lifecycle logic (checking if installed -> checking if active -> installing/enabling) into a single `installAndEnablePlugin` function.
- **ABAC Helpers**: `abac_helpers.ts` provides high-level functions like `createBasicPolicy` that hide the underlying complexity of navigating the System Console and interacting with the DOM.

### 3. Cache/Singleton Pattern
- **`client.ts`**: Implements a `ClientCache` mechanism within `makeClient` to store and reuse authenticated `Client4` instances based on user credentials, reducing the overhead of repeated authentication.

### 4. Merge Pattern
- **`default_config.ts`**: Utilizes the `deepmerge` library to construct server configurations. It takes a static `defaultServerConfig` and merges it with `onPremServerConfig` overrides to produce a final `AdminConfig` object.

## Dependency Graph

### Internal Module Dependencies
The following diagram illustrates how files within the `server` module interact:

```mermaid
graph TD
    subgraph "server module"
        index[index.ts] --> client[client.ts]
        index --> init[init.ts]
        index --> user[user.ts]
        index --> team[team.ts]
        index --> channel[channel.ts]
        index --> post[post.ts]
        index --> abac[abac_helpers.ts]
        index --> plugin[plugin.ts]
        index --> config[default_config.ts]

        init --> client
        init --> team
        init --> user
        init --> config
    end

    init --> util_internal["@/util"]
    user --> util_internal
    team --> util_internal
    post --> util_internal
    client --> config_internal["@/test_config"]
```

### External Dependencies
- **`@mattermost/client`**: Primary dependency for `Client4` API interactions.
- **`@mattermost/types`**: Provides TypeScript definitions for `users`, `teams`, `channels`, `posts`, `config`, and `plugins`.
- **`@playwright/test`**: Used in `init.ts` for test assertions (`expect`) and in `abac_helpers.ts` for browser automation.
- **`luxon`**: Used in `user.ts` for timezone and active hour calculations.
- **`deepmerge`**: Used in `default_config.ts` for configuration object manipulation.

## Key Components & Responsibilities

| Component | Primary Responsibility | Key Functions |
| :--- | :--- | :--- |
| **Client Manager** | API client instantiation and auth caching. | `makeClient` |
| **Environment Init** | Resetting server and preparing test state. | `initSetup`, `getAdminClient` |
| **Configuration** | Defining on-premise server test settings. | `getOnPremServerConfig`, `mergeWithOnPremServerConfig` |
| **User Factory** | Managing test users and preferences. | `createNewUserProfile`, `createRandomUser`, `isOutsideRemoteUserHour` |
| **ABAC Controller** | Managing access control policies and sync. | `createBasicPolicy`, `enableABAC`, `runSyncJob` |
| **Plugin Manager** | Idempotent plugin state management. | `installAndEnablePlugin`, `isPluginActive` |

## Code Patterns & Decisions

- **Uniqueness**: Data factories (Team, Channel, Post) accept a `unique` boolean flag. If true, they append a random alphanumeric suffix to names and display names to prevent collisions in shared test environments.
- **Error Handling**: 
    - `init.ts` uses `try-catch` blocks combined with Playwright's `expect` to fail tests explicitly during setup.
    - `client.ts` catches login errors and returns a client with a null user rather than throwing, allowing the calling test to handle the failure.
    - `post.ts` implements strict validation, throwing an `Error` if `channel_id` or `user_id` are missing.
- **Preference Management**: `user.ts` automatically applies preferences to new test users to disable tutorials and onboarding flows (`category: 'tutorial_step'`, `name: user.id`, `value: '999'`), ensuring a clean UI state for browser automation.


---

## Summary

# Technical Architecture & Code Organization: `e2e-tests/playwright/lib/src/server`
