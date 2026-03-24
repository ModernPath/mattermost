# Interfaces: e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users`

---

# Interfaces Documentation

## Module Overview
This module provides a **Page Object Model (POM)** interface for End-to-End (E2E) testing of the System Console User Management UI. It does not define network protocols (REST/GraphQL), authentication mechanisms, or backend integrations. Instead, it exposes a programmatic API (Classes and Methods) that abstracts Playwright browser interactions for the "Users" section of the System Console.

The module acts as an integration layer between test scripts and the DOM, encapsulating logic for filtering, searching, table manipulation, and modal interactions.

## Public Interface (Page Object API)

The following classes constitute the primary interface for test automation scripts to interact with the User Management UI.

### `Users` (Main Component)
**File:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users/index.ts`

The main entry point for the User Management section.

| Method | Signature | Purpose | Returns |
| :--- | :--- | :--- | :--- |
| `toBeVisible` | `async ()` | Asserts the Users container and header are visible. | `Promise<void>` |
| `isLoadingComplete` | `async ()` | Waits for the loading spinner to disappear. | `Promise<void>` |
| `searchUsers` | `async (term)` | Inputs a search term and waits for loading. | `Promise<void>` |
| `clearSearch` | `async ()` | Clears the search input field. | `Promise<void>` |
| `getFilterCount` | `async ()` | Parses the 'Filters' button text to get active filter count. | `Promise<number>` |
| `openColumnToggleMenu` | `async ()` | Opens the column toggle menu. | `Promise<ColumnToggleMenu>` |
| `openFilterPopover` | `async ()` | Opens the filter popover. | `Promise<FilterPopover>` |
| `openDateRangeSelectorMenu` | `async ()` | Opens the date range selector. | `Promise<DateRangeMenu>` |
| `clickExport` | `async ()` | Triggers the export action. | `Promise<void>` |
| `clickRevokeAllSessions` | `async ()` | Initiates the revoke all sessions action. | `Promise<void>` |
| `goToNextPage` | `async ()` | Navigates to the next page of users. | `Promise<void>` |
| `goToPreviousPage` | `async ()` | Navigates to the previous page of users. | `Promise<void>` |
| `getPaginationInfo` | `async ()` | Retrieves raw pagination text. | `Promise<string>` |
| `getTotalUserCount` | `async ()` | Parses pagination text for total user count. | `Promise<number>` |

### `UsersTable` & `UserRow`
**File:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users/users_table.ts`

Interfaces for interacting with the data grid.

| Class | Method | Signature | Purpose | Returns |
| :--- | :--- | :--- | :--- | :--- |
| `UsersTable` | `toBeVisible` | `async ()` | Asserts the table is visible. | `Promise<void>` |
| `UsersTable` | `getRowByIndex` | `(index: number)` | Retrieves a specific row object. | `UserRow` |
| `UsersTable` | `sortByColumn` | `async (name)` | Clicks column header and waits for sort. | `Promise<'ascending' \| 'descending' \| 'none'>` |
| `UsersTable` | `waitForLoadingComplete` | `async ()` | Waits for spinners to detach. | `Promise<void>` |
| `UserRow` | `click` | `async ()` | Clicks the row to navigate to details. | `Promise<void>` |
| `UserRow` | `getEmail` | `async ()` | Retrieves the user's email text. | `Promise<string>` |
| `UserRow` | `openActionMenu` | `async ()` | Opens the action menu for the user. | `Promise<UserActionMenu>` |

### `FilterPopover`
**File:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users/menus.ts`

Interface for applying complex filters.

| Method | Signature | Purpose | Returns |
| :--- | :--- | :--- | :--- |
| `save` | `async ()` | Clicks Apply and waits for popover close. | `Promise<void>` |
| `searchInTeamMenu` | `async (text)` | Fills team search and waits for async results. | `Promise<void>` |
| `filterByTeam` | `async (name)` | Selects a team (handles static/searched). | `Promise<void>` |
| `filterByRole` | `async (role)` | Selects a role option. | `Promise<void>` |
| `filterByStatus` | `async (status)` | Selects a status option. | `Promise<void>` |

### `UserActionMenu`
**File:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users/user_action_menu.ts`

Interface for context-specific user actions.

| Method | Signature | Purpose | Returns |
| :--- | :--- | :--- | :--- |
| `toBeVisible` | `async ()` | Waits for the menu to be visible. | `Promise<void>` |
| `clickDeactivate` | `async ()` | Clicks the 'Deactivate' item. | `Promise<void>` |
| `clickActivate` | `async ()` | Clicks the 'Activate' item. | `Promise<void>` |
| `clickManageRoles` | `async ()` | Clicks the 'Manage roles' item. | `Promise<void>` |
| `clickManageTeams` | `async ()` | Clicks the 'Manage teams' item. | `Promise<void>` |
| `clickResetPassword` | `async ()` | Clicks the 'Reset password' item. | `Promise<void>` |
| `clickUpdateEmail` | `async ()` | Clicks the 'Update email' item. | `Promise<void>` |
| `clickRevokeSessions` | `async ()` | Clicks the 'Revoke sessions' item. | `Promise<void>` |

### Modals
**File:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users/modals.ts`

Interfaces for specific modal dialogs.

| Class | Method | Signature | Purpose | Returns |
| :--- | :--- | :--- | :--- | :--- |
| `ManageRolesModal` | `save` | `async ()` | Clicks Save and waits for close. | `Promise<void>` |
| `ResetPasswordModal` | `fillPassword` | `async (pwd)` | Fills the password input. | `Promise<void>` |
| `ResetPasswordModal` | `reset` | `async ()` | Clicks Reset and waits for close. | `Promise<void>` |
| `UpdateEmailModal` | `fillEmail` | `async (email)` | Fills the email input. | `Promise<void>` |
| `UpdateEmailModal` | `update` | `async ()` | Clicks Update and waits for close. | `Promise<void>` |

## Data Structures (Types)

The module defines strict types for filter options to ensure valid interactions.

**File:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management/users/menus.ts`

*   **`RoleFilter`**: Union type restricting role inputs to:
    *   `Any`
    *   `System Admin`
    *   `Member`
    *   `Guests (all)`
    *   `Guests in a single channel`
    *   `Guests in multiple channels`
*   **`StatusFilter`**: Union type restricting status inputs to:
    *   `Any`
    *   `Activated users`
    *   `Deactivated users`

## Integration Points

### External Dependencies
*   **Playwright Framework (`@playwright/test`)**:
    *   The module relies entirely on Playwright's `Locator` and `expect` for DOM interaction and assertions.
    *   It utilizes Playwright's auto-waiting mechanisms and error handling for timeouts.

### Internal Dependencies
The module exhibits high cohesion through composition of internal components:

*   **`index.ts`** acts as the aggregator, importing:
    *   `@/ui/components/system_console/base_modal`
    *   `./menus` (for filter/column/date menus)
    *   `./modals` (for specific action dialogs)
    *   `./users_table` (for grid interaction)
    *   `@/ui/components/system_console/sections/user_management/user_detail` (likely for navigation)
*   **`users_table.ts`** imports `./user_action_menu` to handle row-level actions.

### Error Handling Strategy
*   **Timeout Resilience**: The module uses `try-catch` blocks specifically to handle transient loading states (e.g., ignoring timeouts if a spinner disappears too quickly).
*   **Visibility Checks**: Methods like `close()` in menus check visibility before acting to prevent errors.
*   **Async Waits**: Explicit waits (e.g., 500ms for team search results) are hardcoded to handle asynchronous UI updates.

## Protocols & Communication
*   **Protocol**: DOM Manipulation via Playwright API.
*   **Communication**: Direct interaction with browser elements (clicks, text input, attribute retrieval).
*   **Note**: No REST, GraphQL, WebSocket, or external HTTP service integrations are present in this module. It operates strictly within the browser context.


---

## Summary

# Interfaces Documentation
