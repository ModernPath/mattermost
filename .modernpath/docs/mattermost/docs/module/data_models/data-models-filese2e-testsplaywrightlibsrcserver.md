# Data Models: e2e-tests/playwright/lib/src/server

**Tier:** module
**Angle:** data_models
**Target:** `e2e-tests/playwright/lib/src/server`

---

# Data Models Documentation

## Module Overview
The module `e2e-tests/playwright/lib/src/server` serves as the server-side interaction layer for End-to-End (E2E) testing. From a data modeling perspective, this module does not define database schemas or persistent storage entities. Instead, it defines **TypeScript interfaces, types, and configuration objects** used to construct test data, manage API client state, and configure the Mattermost server environment during test execution.

The data structures defined here are primarily used to:
1.  Configure the test environment (Server Config).
2.  Define inputs for generating test entities (Teams, Channels, Users).
3.  Cache and manage authenticated API client sessions.

---

## Defined Data Structures

The following data structures are explicitly defined within the module source code.

### Configuration Models

#### `TestAdminConfig`
*   **File:** `e2e-tests/playwright/lib/src/server/default_config.ts`
*   **Type:** TypeScript Type
*   **Description:** Represents a subset of the `AdminConfig` interface relevant for test configuration overrides. It is used to type-check the specific configuration modifications applied during test setup.
*   **Usage:** Used by `getOnPremServerConfig` and `mergeWithOnPremServerConfig` to ensure type safety when merging default configurations with on-premise specific overrides.

#### `defaultServerConfig`
*   **File:** `e2e-tests/playwright/lib/src/server/default_config.ts`
*   **Type:** Constant Object
*   **Description:** A large constant object containing the base default configuration for a Mattermost server (specifically version v11.4).
*   **Usage:** Serves as the baseline configuration that is deep-merged with specific test overrides.

#### `InitSetupOptions`
*   **File:** `e2e-tests/playwright/lib/src/server/init.ts`
*   **Type:** Interface
*   **Description:** Defines configuration options for the initialization process.
*   **Properties:** Includes settings for user and team creation (specific fields not detailed in analysis).
*   **Usage:** Passed to the `initSetup` function to control the parameters of the test environment creation (e.g., specific user/team settings).

### Client & State Models

#### `UserRequest`
*   **File:** `e2e-tests/playwright/lib/src/server/client.ts`
*   **Type:** Type
*   **Description:** Defines the shape of credentials required to create an API client.
*   **Properties:**
    *   `username`: (string)
    *   `email`: (optional string)
    *   `password`: (string)
*   **Usage:** Used by `makeClient` to authenticate users against the server.

#### `ClientCache`
*   **File:** `e2e-tests/playwright/lib/src/server/client.ts`
*   **Type:** Type
*   **Description:** Represents the cached object containing an authenticated API client and the associated user profile.
*   **Properties:**
    *   `client`: An instance of `Client4`.
    *   `user`: A `UserProfile` object.
*   **Usage:** Returned by `makeClient` to store session state and prevent redundant login operations during tests.

### Test Data Generation Models

#### `ChannelInput`
*   **File:** `e2e-tests/playwright/lib/src/server/channel.ts`
*   **Type:** Type
*   **Description:** Input configuration for generating random channel data.
*   **Usage:** Consumed by `createRandomChannel` to construct `Channel` objects with specific properties and optional unique naming.

---

## External Data Dependencies

The module relies heavily on data structures imported from the `@mattermost/types` packages. While these are not defined in this module, they are central to its data handling operations.

*   **`@mattermost/types/config`**: Provides `AdminConfig` used in `default_config.ts`.
*   **`@mattermost/types/users`**: Provides `UserProfile` used in `client.ts` and `abac_helpers.ts`.
*   **`@mattermost/types/teams`**: Provides `Team` used in `init.ts` and `team.ts`.
*   **`@mattermost/types/channels`**: Provides `Channel` used in `channel.ts`.
*   **`@mattermost/types/posts`**: Provides `Post` used in `post.ts`.
*   **`@mattermost/types/plugins`**: Provides plugin-related types used in `plugin.ts`.

---

## Data Validation & Business Rules

The module enforces specific constraints and validation logic on the data structures it handles:

### Server Configuration Constraints
*   **Password Complexity:** In `onPremServerConfig`, password minimum length is set to 5, and complexity requirements (lowercase, number, uppercase, symbol) are explicitly disabled.
*   **Plugin States:** The configuration explicitly sets the state of specific plugins (e.g., `com.mattermost.calls` disabled, `playbooks` enabled).
*   **Team Settings:** The server is configured as an "Open Server" with a maximum of 2000 users per team.

### Test Data Generation Rules
*   **Uniqueness:**
    *   **Teams:** If the `unique` flag is true in `createRandomTeam`, the team name and display name are suffixed with a random ID.
    *   **Channels:** If the `unique` flag is true in `createRandomChannel`, the channel name and display name are suffixed with a random string.
*   **User Creation:**
    *   Usernames must start with a letter (Mattermost requirement enforced in `abac_helpers.ts`).
    *   Usernames are generated using a prefix combined with a random ID.
    *   Newly created users have preferences set to disable tutorials and onboarding steps.
*   **Post Creation:**
    *   A post cannot be created without a valid `channel_id` and `user_id`.
    *   The `pending_post_id` must be formatted as `user_id:timestamp`.
    *   Message content must include a random ID string to ensure uniqueness.

### ABAC Data Rules
*   **Attributes:** Attribute fields must exist in the system before setting values on user profiles.
*   **Policies:** Policies can be created in "Basic" mode (attribute/operator/value) or "Advanced" mode (CEL expression). They may optionally have auto-sync enabled and be associated with specific channels.

---

## Persistence & Storage
*   **Database Schemas:** None defined in this module.
*   **Migrations:** None defined in this module.
*   **Caching Strategy:** The module implements a client-side caching mechanism for API clients (`ClientCache` in `client.ts`) to avoid redundant HTTP authentication requests during test execution. No distributed caching or database persistence logic is present.


---

## Summary

# Data Models Documentation
