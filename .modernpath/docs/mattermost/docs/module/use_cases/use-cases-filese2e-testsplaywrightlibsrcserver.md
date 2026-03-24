# Use Cases: e2e-tests/playwright/lib/src/server

**Tier:** module
**Angle:** use_cases
**Target:** `e2e-tests/playwright/lib/src/server`

---

This document describes the user workflows and business processes implemented in the `e2e-tests/playwright/lib/src/server` module. This module provides the backend orchestration and administrative workflows required to prepare a Mattermost server for end-to-end testing.

## Overview
From a use-case perspective, this module allows a test actor (typically an automated script acting as a System Administrator) to programmatically configure the server, manage users and teams, and manipulate advanced features like Attribute-Based Access Control (ABAC) and plugins. It focuses on transitioning the server from a generic state to a specific, reproducible test environment.

## User Roles and Personas
The following roles are explicitly evidenced in the code:
*   **System Administrator (Admin):** The primary persona used for server-wide configuration, such as resetting server settings, managing ABAC policies, and installing plugins (`init.ts`, `abac_helpers.ts`, `plugin.ts`).
*   **Regular User:** A persona created during test setup to participate in teams and channels (`init.ts`, `user.ts`).
*   **Remote User:** A specialized user context used for timezone-based availability calculations (`user.ts`).

## Key User Journeys and Workflows

### 1. Test Environment Initialization
This workflow orchestrates the creation of a fresh, isolated testing environment.
*   **Process Flow:**
    1.  **Admin Authentication:** The system logs in as the default system administrator (`getAdminClient`).
    2.  **Configuration Reset:** The server configuration is reset to a default on-premise state (`initSetup`).
    3.  **Team Creation:** A new team is generated with a unique name (`createNewTeam`).
    4.  **User Provisioning:** A new regular user is created (`createNewUserProfile`).
    5.  **Association:** The new user is added to the newly created team.
    6.  **Profile Customization:** Optionally, a default profile image is uploaded for the user.
*   **Outcome:** A fully configured team and user ready for functional testing.

### 2. Attribute-Based Access Control (ABAC) Management
This workflow allows an Admin to manage complex access control policies via the System Console.
*   **Process Flow:**
    1.  **Enable/Disable ABAC:** The Admin toggles the ABAC feature state in the System Console and saves the changes (`enableABAC`, `disableABAC`).
    2.  **User Attribute Assignment:** The Admin creates users with specific profile attributes (e.g., Department, Role) mapped to field IDs (`createUserWithAttributes`).
    3.  **Policy Creation (Basic):** The Admin creates a policy using a table-based editor, defining attribute-operator-value expressions (`createBasicPolicy`).
    4.  **Policy Creation (Advanced):** The Admin creates a policy using Common Expression Language (CEL) for complex logic (`createAdvancedPolicy`).
    5.  **Policy Lifecycle:** The Admin can edit existing policies, delete them, or associate them with specific channels.
    6.  **Synchronization:** The Admin triggers an ABAC sync job to apply policy changes across the system (`runSyncJob`).
*   **Verification:** The system verifies if users are correctly added to or removed from channels based on these policies (`verifyUserInChannel`).

### 3. Server Configuration & Policy Overrides
This workflow ensures the server adheres to specific business rules required for a stable testing environment.
*   **Business Rules Implemented:**
    *   **Password Policy:** Minimum length is set to 5, and complexity requirements (uppercase, symbols, etc.) are disabled for testing convenience (`default_config.ts`).
    *   **Onboarding:** Server onboarding flows and security fix alerts are disabled to prevent UI interference during tests.
    *   **Open Server:** The server is configured to allow users to join teams without explicit invitations.
    *   **Plugin Constraints:** Specific plugins like `com.mattermost.calls` and `com.mattermost.nps` are disabled, while `playbooks` is enabled.

### 4. Plugin Lifecycle Management
An Admin manages the availability of server extensions.
*   **Workflow:**
    1.  **Status Check:** The Admin checks if a plugin is installed or active (`getPluginStatus`).
    2.  **Idempotent Installation:** If a plugin is missing, it is installed via a URL. If it is installed but inactive, the Admin enables it (`installAndEnablePlugin`).

### 5. Content and Structure Generation
Users (or scripts) generate the necessary data structures for communication testing.
*   **Team/Channel Creation:** Users create teams and channels with randomized names to ensure uniqueness across test runs (`createRandomTeam`, `createRandomChannel`).
*   **Messaging:** Users generate post objects. The system enforces that every post must have a valid `channel_id` and `user_id` (`createRandomPost`).

## Business Process Flows

### Timezone-Aware User Activity
The system implements a calculation to determine if a user is "active" based on their configured timezone.
*   **Logic:** A user is considered "outside active hours" if the current hour in their specific timezone is greater than or equal to a defined end limit or less than a start limit (`isOutsideRemoteUserHour`).

## Edge Cases and Error Handling
*   **ABAC Configuration:** The system checks for disabled button states in the System Console to handle scenarios where no changes are needed, preventing redundant save actions.
*   **User Creation:** Usernames are validated to ensure they start with a letter, adhering to Mattermost requirements.
*   **Post Validation:** The system throws an error if a test attempts to create a post without the mandatory `channel_id` or `user_id`.
*   **Authentication Failures:** If a login attempt fails during client creation, the system logs the error and returns a client with a null user rather than crashing the setup process (`client.ts`).
*   **ABAC Verification:** While `verifyUserInChannel` is implemented, the implementation details for `verifyUserNotInChannel` are not fully determined from the available code.

## Permission and Access Control Scenarios
*   **Admin-Only Operations:** Configuration resets, plugin management, and ABAC policy modifications require an authenticated Admin client (`getAdminClient`).
*   **Policy Association:** Policies can be scoped specifically to certain channels or applied globally (`createBasicPolicy`).
*   **Attribute Mapping:** Access is determined by mapping user profile attributes to system-defined field IDs before policy evaluation.


---

## Summary

This document describes the user workflows and business processes implemented in the `e2e-tests/playwright/lib/src/server` module. This module provides the backend orchestration and administrative workflows required to prepare a Mattermost server for end-to-end testing.
