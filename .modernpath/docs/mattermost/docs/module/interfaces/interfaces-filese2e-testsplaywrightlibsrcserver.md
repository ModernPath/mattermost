# Interfaces: e2e-tests/playwright/lib/src/server

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/server`

---

# Interfaces Documentation: `e2e-tests/playwright/lib/src/server`

## Overview
The module `e2e-tests/playwright/lib/src/server` provides a suite of helper functions and utilities that act as an interface layer for End-to-End (E2E) tests to interact with the Mattermost server. It abstracts the underlying `@mattermost/client` (Client4) API to handle authentication, entity creation (users, teams, channels), configuration management, and specific feature testing (ABAC, plugins). The module serves as a facade for server-side operations, combining API calls with data generation and UI interaction for the System Console.

## Client & Authentication Interface

The module manages interaction with the Mattermost API through a client factory pattern.

### `e2e-tests/playwright/lib/src/server/client.ts`
This file defines the primary interface for obtaining an authenticated API client.

*   **Function:** `makeClient`
    *   **Purpose:** Creates a new `Client4` instance or returns a cached instance. Handles authentication via login and constructs the user profile.
    *   **Input:** `UserRequest` (Type)
        *   `username`: string
        *   `email`?: string (optional)
        *   `password`: string
    *   **Returns:** `Promise<ClientCache>`
        *   `client`: The authenticated `Client4` instance.
        *   `user`: The `UserProfile` associated with the client.
    *   **Side Effects:** Performs HTTP login requests; updates internal cache state.
    *   **Error Handling:** Catches login errors, logs them (unless skipped), and returns a client with a null user object instead of throwing.

### `e2e-tests/playwright/lib/src/server/init.ts`
Provides high-level orchestration for test initialization and authentication.

*   **Function:** `getAdminClient`
    *   **Purpose:** Authenticates as the default system administrator and returns the API client instance.
    *   **Returns:** `Promise<Object>` (Client instance).
    *   **Side Effects:** HTTP.

## Server API Integration (Functional Interfaces)

The following functions provide the interface for creating and managing server entities via the Mattermost Client4 API.

### User Management
*   **File:** `e2e-tests/playwright/lib/src/server/user.ts`
    *   **Function:** `createNewUserProfile`
        *   **Purpose:** Creates a user via the API, sets the password, and applies preferences to disable tutorials/onboarding.
        *   **Returns:** `Promise<UserProfile>`.
        *   **Side Effects:** HTTP.
*   **File:** `e2e-tests/playwright/lib/src/server/abac_helpers.ts`
    *   **Function:** `createUserWithAttributes`
        *   **Purpose:** Creates a user and sets custom profile attributes by mapping attribute names to field IDs.
        *   **Returns:** `Promise<UserProfile>`.
        *   **Side Effects:** HTTP.
    *   **Function:** `verifyUserInChannel`
        *   **Purpose:** Checks if a user is a member of a specific channel via the API.
        *   **Returns:** `Promise<boolean>`.

### Team Management
*   **File:** `e2e-tests/playwright/lib/src/server/team.ts`
    *   **Function:** `createNewTeam`
        *   **Purpose:** Generates a random team payload and uses the Client4 API to create the team.
        *   **Returns:** `Promise<Team>`.
        *   **Side Effects:** HTTP.

### Plugin Management
*   **File:** `e2e-tests/playwright/lib/src/server/plugin.ts`
    *   **Function:** `isPluginActive`
        *   **Purpose:** Checks if a specific plugin is active.
        *   **Returns:** `Promise<boolean>`.
    *   **Function:** `getPluginStatus`
        *   **Purpose:** Retrieves detailed status (installed/active) of a plugin.
        *   **Returns:** `Promise<{isInstalled: boolean; isActive: boolean}>`.
    *   **Function:** `installAndEnablePlugin`
        *   **Purpose:** Ensures a plugin is installed and active (idempotent operation).
        *   **Returns:** `Promise<void>`.

### Configuration Management
*   **File:** `e2e-tests/playwright/lib/src/server/init.ts`
    *   **Function:** `initSetup`
        *   **Purpose:** Orchestrates full test setup, including logging in as admin, resetting server configuration to default on-premise state, and creating teams/users.
        *   **Returns:** `Promise<Object>`.
        *   **Side Effects:** HTTP (config reset, entity creation).

## System Console UI Integration

The module includes interfaces for interacting with the Mattermost System Console UI via Playwright, specifically for Attribute-Based Access Control (ABAC).

*   **File:** `e2e-tests/playwright/lib/src/server/abac_helpers.ts`
    *   **Function:** `enableABAC` / `disableABAC`
        *   **Purpose:** Navigates to the System Console and toggles ABAC settings via DOM interaction (clicking radio buttons and saving).
    *   **Function:** `createBasicPolicy` / `createAdvancedPolicy`
        *   **Purpose:** Creates ABAC policies using the Table Editor or CEL Editor in the UI.
    *   **Function:** `editPolicy` / `deletePolicy`
        *   **Purpose:** Modifies or removes policies via the UI.
    *   **Function:** `runSyncJob`
        *   **Purpose:** Triggers the ABAC sync job via the UI.

## Data Interfaces (Types & Schemas)

The module defines and utilizes specific TypeScript interfaces to structure data exchanged with the API.

### Defined Types
*   **`InitSetupOptions`** (`init.ts`): Configuration options for test initialization, including user and team settings.
*   **`UserRequest`** (`client.ts`): Credentials structure for client creation (`username`, `email`, `password`).
*   **`ClientCache`** (`client.ts`): Structure containing the `client` (Client4) and `user` (UserProfile).
*   **`TestAdminConfig`** (`default_config.ts`): Type representing a subset of `AdminConfig` for test overrides.
*   **`ChannelInput`** (`channel.ts`): Configuration object for generating channel data.

### External Dependencies
The module relies on the following external libraries for integration:
*   **`@mattermost/client`**: The core Client4 API driver.
*   **`@mattermost/types/...`**: Type definitions for `users`, `teams`, `channels`, `posts`, `plugins`, and `config`.

## Error Handling
*   **API Calls:** Functions generally rely on the `Client4` promise rejection mechanism or utilize try-catch blocks to log errors without failing the test suite immediately (e.g., `client.ts` logs errors but returns a null user).
*   **Validation:** `abac_helpers.ts` throws explicit errors when attribute fields are not found. `post.ts` throws an Error if `channel_id` or `user_id` are missing.
*   **UI Interactions:** `abac_helpers.ts` checks for disabled button states to handle scenarios where no changes are needed.


---

## Summary

# Interfaces Documentation: `e2e-tests/playwright/lib/src/server`
