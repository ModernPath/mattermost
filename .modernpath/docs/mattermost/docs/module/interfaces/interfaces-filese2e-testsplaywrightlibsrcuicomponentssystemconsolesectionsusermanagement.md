# Interfaces: e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management

**Tier:** module
**Angle:** interfaces
**Target:** `e2e-tests/playwright/lib/src/ui/components/system_console/sections/user_management`

---

# Interfaces Documentation

## Module Overview
This module provides **Page Object Model (POM)** interfaces for the User Management section of the Mattermost System Console. It acts as an abstraction layer for End-to-End (E2E) tests, defining the programmatic interface for interacting with UI components rather than backend network endpoints.

**Note:** This module consists of UI test automation code. It does not define REST/GraphQL APIs, WebSocket protocols, or database schemas. The "interfaces" documented here are the public methods exposed to test scripts to manipulate the DOM and verify UI state via the Playwright framework.

## Component Interfaces

### 1. User Detail Interface
**File:** `user_detail.ts`

This interface models the User Detail view, including profile configuration, team membership, and modal interactions.

#### Classes
*   **`UserDetail`**: Main container for the user detail view.
*   **`AdminUserCard`**: Represents the user profile card with editable fields.
*   **`TeamMembershipPanel`**: Represents the panel listing user team associations.
*   **`SaveChangesModal`**: Represents the confirmation modal for persisting changes.

#### Key Methods (API)
| Method | Visibility | Returns | Purpose |
| :--- | :--- | :--- | :--- |
| `UserDetail.toBeVisible()` | Public | `Promise<void>` | Asserts the main container and header are visible. |
| `UserDetail.goBack()` | Public | `Promise<void>` | Navigates to the previous page. |
| `UserDetail.save()` | Public | `Promise<void>` | Triggers the save action for user changes. |
| `UserDetail.cancel()` | Public | `Promise<void>` | Triggers the cancel action to discard changes. |
| `UserDetail.waitForSaveComplete()` | Public | `Promise<void>` | Waits for the save operation to complete (button disabled). |
| `AdminUserCard.getFieldInputByExactLabel(label)` | Public | `Locator` | Locates an input field by its exact label text. |
| `AdminUserCard.getSelectByExactLabel(label)` | Public | `Locator` | Locates a select dropdown by its exact label text. |
| `AdminUserCard.getFieldError(label)` | Public | `Locator` | Locates the error message for a specific field. |
| `SaveChangesModal.getChanges()` | Public | `Promise<string[]>` | Retrieves the list of change summaries displayed in the modal. |

---

### 2. Delegated Granular Administration Interface
**File:** `delegated_granular_administration.ts`

This interface models the hierarchical structure of the Delegated Granular Administration page, specifically focusing on the listing and editing of admin roles.

#### Classes
*   **`DelegatedGranularAdministration`**: Main page object.
*   **`AdminRolesPanel`**: Container for the roles list.
*   **`DataGrid`**: Represents the grid structure holding roles.
*   **`RoleRow`**: Represents a single role entry in the grid.

#### Key Methods (API)
| Method | Visibility | Returns | Purpose |
| :--- | :--- | :--- | :--- |
| `DelegatedGranularAdministration.toBeVisible()` | Public | `Promise<void>` | Asserts the main page header is visible. |
| `RoleRow.toBeVisible()` | Public | `Promise<void>` | Asserts a specific role row is visible. |
| `RoleRow.clickEdit()` | Public | `Promise<void>` | Clicks the 'Edit' link for the role. |
| `RoleRow.getRoleName()` | Public | `Promise<string>` | Retrieves the role name text. |
| `RoleRow.getDescription()` | Public | `Promise<string>` | Retrieves the role description text. |
| `RoleRow.getType()` | Public | `Promise<string>` | Retrieves the role type text. |

---

### 3. System Roles Interface
**File:** `system_roles.ts`

This interface provides tools for interacting with the System Roles editing page, specifically for managing permission hierarchies and values.

#### Classes
*   **`SystemRoles`**: Main container for the role editing page.
*   **`PrivilegesPanel`**: Container for permission sections.
*   **`PermissionSection`**: Represents a top-level permission category (e.g., User Management).
*   **`PermissionSubsection`**: Represents a granular permission within a section.

#### Key Methods (API)
| Method | Visibility | Returns | Purpose |
| :--- | :--- | :--- | :--- |
| `SystemRoles.toBeVisible()` | Public | `Promise<void>` | Asserts the System Roles container is visible. |
| `SystemRoles.goBack()` | Public | `Promise<void>` | Navigates back to the previous page. |
| `SystemRoles.save()` | Public | `Promise<void>` | Persists role changes. |
| `SystemRoles.cancel()` | Public | `Promise<void>` | Discards role changes. |
| `SystemRoles.getRoleName()` | Public | `Promise<string>` | Retrieves the name of the role being edited. |
| `PermissionSection.getPermissionValue()` | Public | `Promise<string>` | Gets the current permission level text (e.g., 'Can edit'). |
| `PermissionSection.setPermission(level)` | Public | `Promise<void>` | Sets the permission level via dropdown ('Can edit', 'Read only', 'No access'). |
| `PermissionSection.expandSubsections()` | Public | `Promise<void>` | Expands the list of granular subsections. |
| `PermissionSection.collapseSubsections()` | Public | `Promise<void>` | Collapses the list of granular subsections. |
| `PermissionSection.hasSubsections()` | Public | `Promise<boolean>` | Checks if subsections exist for the section. |
| `PermissionSection.getSubsection(name)` | Public | `PermissionSubsection` | Returns an object for a specific subsection. |
| `PermissionSubsection.getPermissionValue()` | Public | `Promise<string>` | Gets the permission value for a subsection. |

---

### 4. Permissions System Scheme Interface
**File:** `permissions_system_scheme.ts`

This interface targets the System Scheme permissions page, specifically designed to verify the state of specific permission toggles.

#### Classes
*   **`PermissionsSystemScheme`**: Page object for the System Scheme page.

#### Key Methods (API)
| Method | Visibility | Returns | Purpose |
| :--- | :--- | :--- | :--- |
| `PermissionsSystemScheme.toBeVisible()` | Public | `Promise<void>` | Asserts the 'System Scheme' header is visible. |
| `PermissionsSystemScheme.getManageChannelAutoTranslationRows(section)` | Public | `Locator` | Locates permission rows for 'Manage Channel Auto Translation'. |
| `PermissionsSystemScheme.expectManageChannelAutoTranslationChecked(section)` | Public | `Promise<void>` | Asserts specific permission rows are checked. |
| `PermissionsSystemScheme.expectManageChannelAutoTranslationUnchecked(section)` | Public | `Promise<void>` | Asserts specific permission rows are unchecked. |

## Dependencies & Integrations

### External Integrations
*   **Playwright (`@playwright/test`)**:
    *   **Protocol**: DOM interaction via Playwright's `Locator` API.
    *   **Assertion Library**: Uses `expect` for verifying UI states (visibility, class names, text content).
    *   **Integration**: All classes in this module depend on Playwright to locate elements and simulate user actions (click, type).

### Internal Module Dependencies
*   **`@/ui/components/system_console/base_modal`**:
    *   **Usage**: The `SaveChangesModal` class in `user_detail.ts` extends a base modal class from this path.
*   **`./system_roles`**:
    *   **Usage**: The `DelegatedGranularAdministration` class in `delegated_granular_administration.ts` imports this module, likely to handle navigation or interaction with the specific role editing interface defined there.

## Error Handling
*   **Assertion Failures**: Methods generally rely on Playwright's `expect` API, which throws errors if assertions (e.g., `toBeVisible`, `toBeEnabled`) fail.
*   **Null Handling**: Getters that retrieve text content (e.g., `getRoleName`, `getDescription`) use the nullish coalescing operator (`??`) to return empty strings if text content is null, preventing runtime crashes during data retrieval.
*   **Explicit Errors**: The `PermissionsSystemScheme` class explicitly throws an `Error` if expected permission rows are not found before attempting assertions.


---

## Summary

# Interfaces Documentation
