# REST API

**Category:** integration

Exposes HTTP endpoints for managing architecture data and operations via controllers.

## Implementations

### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## REST API in Channels Core

### `server/channels/api4/apitestlib.go`
To provide a comprehensive setup and teardown framework for API integration tests.

**Key functions:** `SetMainHelper`, `setupTestHelper`, `getLicense`, `setupStores`

### `server/channels/api4/doc.go`
To document the architecture, security patterns, and responsibilities of the API v4 layer.


### `server/channels/api4/permission.go`
To provide an API endpoint for expanding a list of permissions to include any related ancillary permissions.

**Key functions:** `InitPermissions`, `appendAncillaryPermissionsPost`

### `server/channels/api4/post_test.go`
To verify the robustness and correctness of the Post creation API, including permissions, file handling, and data integrity.

**Key functions:** `enableBurnOnReadFeature`, `TestCreatePost`

### `server/channels/api4/status.go`
Handle user status CRUD operations via API v4 endpoints

**Key functions:** `InitStatus`, `getUserStatus`, `getUserStatusesByIds`, `updateUserStatus`, `updateUserCustomStatus`

### `server/channels/api4/team_test.go`
To validate the correctness, security, and configuration-driven behavior of team creation endpoints in the API v4 layer.

**Key functions:** `TestCreateTeam`, `TestCreateTeamSanitization`

### `server/channels/api4/user.go`
To configure API endpoints and handlers for all user-related operations including authentication, profile management, and session control.

**Key functions:** `InitUser`, `loginSSOCodeExchange`

### `server/channels/app/channels.go`
To serve as the primary application struct for Channels, holding state, managing lifecycle, and coordinating subsystem initialization.

**Key functions:** `NewChannels`, `Start`, `Stop`, `AddConfigListener`, `RemoveConfigListener`

### `server/channels/app/teams/service.go`
Define and initialize the TeamService with its required dependencies for team management operations.

**Key functions:** `New`, `ServiceConfig.validate`



**Key Files:**
  - `server/channels/api4/apitestlib.go`
  - `server/channels/api4/doc.go`
  - `server/channels/api4/permission.go`
  - `server/channels/api4/post_test.go`
  - `server/channels/api4/status.go`
  - `server/channels/api4/team_test.go`
  - `server/channels/api4/user.go`
  - `server/channels/app/channels.go`
  - `server/channels/app/teams/service.go`


### E2E Testing

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## REST API in E2E Testing

### `e2e-tests/playwright/lib/src/server/init.ts`
To initialize a clean test environment with a configured admin, team, and regular user before test execution.

**Key functions:** `initSetup`, `getAdminClient`, `getUrl`



**Key Files:**
  - `e2e-tests/playwright/lib/src/server/init.ts`


---
*Exported from ModernPath on 2026-03-24*
