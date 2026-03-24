# Use Cases: server/channels/app/users

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/users`

---

# Use Cases Documentation: Users Module

## Overview
This module provides the business logic for managing the complete lifecycle of users within the Channels Core subsystem. It handles workflows for user creation, profile management, authentication security (MFA and passwords), and user lookup operations. The system enforces specific business rules regarding role assignments, domain validation, and data visibility based on user roles.

**Note:** User roles and personas are derived from business logic and role assignments found in the code (e.g., SystemAdmin, SystemGuest). Explicit permission checks are referenced in sanitization logic but detailed permission matrices are not defined in this layer.

---

## User Roles and Personas

Based on the business logic and role assignment rules implemented in the code:

*   **System Administrator:** The first user created in the system. Receives both `SystemAdminRoleId` and `SystemUserRoleId`. Has access to full profile details (email, fullname, authservice, authdata) when viewing other users.
*   **Regular User:** Standard users created after the first user. Assigned `SystemUserRoleId`. Subject to email domain restrictions and profile sanitization (sensitive fields may be hidden).
*   **Guest User:** Users created with the `Guest` option. Assigned `SystemGuestRoleId`. Subject to specific guest email domain restrictions.
*   **Bot User:** Automated accounts. Excluded from "first user" promotion logic. Receives a specific static default profile image.
*   **External Auth Users:** Users authenticated via LDAP or SAML (identified by `AuthService` field). Exempt from certain local validation rules like email domain matching and password requirements.

---

## Key User Workflows

### 1. User Creation and Onboarding

**Workflow:** Creating a new user account via the `CreateUser` function.

*   **Description:** This process handles the registration or import of new users, applying validation rules and assigning appropriate roles based on system state and user type.
*   **Business Rules:**
    *   **First User Promotion:** If the user store is empty, the created user is automatically assigned the `SystemAdminRoleId` in addition to the `SystemUserRoleId`.
    *   **Standard Role Assignment:** Subsequent users are assigned `SystemUserRoleId`. Guests are assigned `SystemGuestRoleId`.
    *   **Domain Validation:**
        *   Regular users (non-LDAP/non-SAML) must have an email domain matching the configured allowed domains.
        *   Guest users (non-LDAP/non-SAML) must have an email domain matching the configured guest allowed domains.
    *   **Locale Validation:** User locale must be supported by the system or fallback to the default client locale.
    *   **Password Requirement:** Users with an empty `AuthService` (local accounts) must undergo password validation.
*   **Edge Cases:**
    *   If the first System Administrator is permanently deleted, the *next* user created is promoted to System Administrator.
    *   Creating a Bot account does not reset the "first user" counter; the next real user created after an admin deletion still becomes admin.

### 2. Profile Picture Management

**Workflow:** Retrieving or generating a user avatar via `GetProfileImage`.

*   **Description:** Ensures a user has a profile picture, either from a file upload or a dynamically generated default.
*   **Process Flow:**
    1.  The system checks if a file storage driver is configured. If not, it generates a default image immediately.
    2.  If a driver exists, the system checks if the user has uploaded a picture (indicated by `LastPictureUpdate`).
    3.  If no uploaded picture exists, the system generates a default image and attempts to save it to the file store for future requests.
*   **Variations:**
    *   **Bot Users:** Receive a static, pre-embedded default icon (`bot_default_icon.png`).
    *   **Regular Users:** Receive a dynamically generated image consisting of a colored square with their initial. The background color is determined by a hash of their User ID.
*   **Legacy Handling:** If the system configuration references a legacy font name (`luximbi.ttf`), it is automatically mapped to `nunito-bold.ttf`.

### 3. User Lookup and Discovery

**Workflow:** Searching for and retrieving user information.

*   **Description:** Administrators and systems can retrieve user data through various query methods.
*   **Capabilities:**
    *   **Direct Lookup:** Retrieve users by ID, Username, Email, Remote ID, or Authentication data.
    *   **Bulk Retrieval:** Retrieve multiple users by ID or Username.
    *   **Pagination:** Retrieve paginated lists of users (`GetUsersPage`, `GetUsersInTeamPage`, `GetUsersNotInTeamPage`).
    *   **Team Context:** Filter users based on team membership (e.g., `GetUsersInTeam`, `GetUsersWithoutTeam`).
*   **Data Visibility (Sanitization):**
    *   **Admin View:** Admins receive full profile details including email, full name, and authentication data.
    *   **Non-Admin View:** Standard users receive a sanitized profile where sensitive fields (email, auth data) are omitted based on configuration.

### 4. Security Management (MFA)

**Workflow:** Managing Multi-Factor Authentication for a user account.

*   **Description:** Users can enable or disable MFA on their accounts.
*   **Processes:**
    *   **Setup:** `GenerateMfaSecret` creates a new MFA secret and generates a QR code for the user to scan with an authenticator app.
    *   **Activation:** `ActivateMfa` enables MFA for the user, persisting the secret.
    *   **Deactivation:** `DeactivateMfa` removes MFA requirements from the user account.

### 5. Password Management

**Workflow:** Validating password complexity during account creation or updates.

*   **Description:** Enforces security policies for user passwords.
*   **Validation Rules (Configurable):**
    *   **Length:** Must meet minimum length and not exceed maximum length.
    *   **Complexity:** Depending on settings, passwords must contain:
        *   Lowercase letters
        *   Uppercase letters
        *   Numbers
        *   Symbols
*   **Error Handling:** Validation failures return specific error IDs (e.g., `model.user.is_valid.pwd_min_length.app_error`) to allow for user-friendly feedback.

### 6. Role and Lifecycle Changes

**Workflow:** Changing a user's status or role type.

*   **Description:** Administrators can modify user roles or perform bulk cleanup operations.
*   **Operations:**
    *   **Promotion:** `PromoteGuestToUser` converts a guest account to a regular user account.
    *   **Demotion:** `DemoteUserToGuest` converts a regular user account to a guest account.
    *   **Bulk Deactivation:**
        *   `DeactivateAllGuests`: Deactivates all guest users in the system.
        *   `DeactivateMagicLinkGuests`: Deactivates specifically those guests created via magic links.

---

## Business Process Flows

### First User System Initialization Flow

This sequence describes the automatic setup of the initial system administrator.

1.  **Trigger:** A call to `CreateUser` occurs when the system contains no users.
2.  **Check:** Service checks if the UserStore is empty.
3.  **Assignment:**
    *   If Store is empty: Assign `SystemAdminRoleId` AND `SystemUserRoleId`.
    *   If Store is not empty: Assign `SystemUserRoleId` (or `SystemGuestRoleId` if applicable).
4.  **Validation:** Perform domain and password validation.
5.  **Persistence:** Save the user to the database.
6.  **Subsequent State:** Future calls to `CreateUser` will only assign standard roles unless the admin is deleted.

### Invitation Expiry Flow

*   **Rule:** Invitation tokens generated by the system have a hardcoded lifetime.
*   **Constraint:** Invitation tokens expire after **48 hours** (172,800,000 milliseconds). This is a constant business rule defined in the module constants.

### Cache Invalidation Flow

*   **Trigger:** User data is updated or modified.
*   **Action:** `InvalidateCacheForUser` is called.
*   **Scope:** The system invalidates cached user data locally on the current node.
*   **Cluster Propagation:** The system publishes a message to the cluster to ensure cached data is invalidated on all other nodes, maintaining data consistency across the deployment.

---

## Common Usage Patterns

*   **Username Availability:** Before creating a user, the system checks `IsUsernameTaken`. A username is considered "taken" only if it passes format validation (`IsValidUsername`) AND exists in the data store.
*   **Profile Updates:** Updates to user profiles are handled via `UpdateUser`, which can optionally update user roles if the caller has permissions. Notification properties are updated separately via `UpdateUserNotifyProps`.
*   **ETag Usage:** For caching efficiency, the system provides `GetUsersEtag` and `GetUsersInTeamEtag`. These generate hash identifiers for user lists, allowing clients to determine if data has changed since the last request.


---

## Summary

# Use Cases Documentation: Users Module
