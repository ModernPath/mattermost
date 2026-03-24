# Interfaces: server/channels/app/users

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/users`

---

# Interfaces Documentation: `server/channels/app/users`

## Overview
This module implements the **UserService**, a core business logic layer within the Channels Core subsystem. It acts as the primary interface for user lifecycle management, exposing a Go-based API for user creation, retrieval, updates, authentication (MFA), and profile management.

The module follows the **Service Layer** and **Repository Pattern**, delegating persistence to store interfaces while handling business rules such as domain validation, role assignment, and sanitization. It integrates with external systems for file storage, caching, and cluster messaging.

**Note:** This module defines the internal service API and integration points. It does not contain HTTP controllers or REST endpoint definitions.

---

## Core Service Interface (`UserService`)

The `UserService` struct provides the public interface for user operations. It is initialized via the `New` function with a strict dependency injection configuration.

### Initialization
*   **Function:** `New(config *ServiceConfig) (*UserService, error)`
    *   **Purpose:** Constructor that validates mandatory dependencies (Stores, Config, License) before initializing the service.
    *   **Throws Error:** If mandatory configuration parameters are missing.

### User Lifecycle APIs

| Function | Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `CreateUser(user *model.User, userOptions *UserCreateOptions)` | Creates a new user with role assignment, domain validation, and special handling for the first system user. | `*model.User, error` | Database, State |
| `UpdateUser(user *model.User, allowRoleUpdate bool)` | Updates user information with optional role update permission. | `*model.User, error` | Database |
| `UpdateUserNotifyProps(userId string, props map[string]string)` | Updates notification properties for a user. | `error` | Database |
| `DemoteUserToGuest(userId string)` | Demotes a regular user to a guest user. | `*model.User, error` | Database |
| `PromoteGuestToUser(userId string)` | Promotes a guest user to a regular user. | `error` | Database |
| `DeactivateAllGuests()` | Deactivates all guest users in the system. | `[]string, error` | Database |
| `DeactivateMagicLinkGuests()` | Deactivates guest users created via magic links. | `[]string, error` | Database |

### User Retrieval APIs

| Function | Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `GetUser(userId string)` | Retrieves a single user by ID. | `*model.User, error` | None |
| `GetUsers(userIds []string)` | Retrieves multiple users by their IDs. | `[]*model.User, error` | None |
| `GetUserByUsername(username string)` | Retrieves a user by username. | `*model.User, error` | None |
| `GetUserByEmail(email string)` | Retrieves a user by email address. | `*model.User, error` | None |
| `GetUserByRemoteID(remoteID string, authService string)` | Retrieves a user by remote ID. | `*model.User, error` | None |
| `GetUserByAuth(authData *string, authService string)` | Retrieves a user by authentication data and service. | `*model.User, error` | None |
| `GetUsersPage(page int, perPage int)` | Retrieves a paginated list of users with sanitization. | `[]*model.User, error` | None |
| `GetUsersByIds(userIds []string, allowFromCache bool)` | Retrieves users by IDs with optional caching. | `[]*model.User, error` | State (if cached) |
| `GetUsersFromProfiles(options *model.UserGetOptions)` | Retrieves users based on profile options. | `[]*model.User, error` | None |

### Team Membership APIs

| Function | Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `GetUsersInTeam(teamId string)` | Retrieves users who are members of a specific team. | `[]*model.User, error` | None |
| `GetUsersNotInTeam(teamId string)` | Retrieves users who are not members of a specific team. | `[]*model.User, error` | None |
| `GetUsersInTeamPage(teamId string, page int, perPage int)` | Retrieves a paginated list of users in a team. | `[]*model.User, error` | None |
| `GetUsersNotInTeamPage(teamId string, page int, perPage int)` | Retrieves a paginated list of users not in a team. | `[]*model.User, error` | None |
| `GetUsersWithoutTeam()` | Retrieves users who are not members of any team. | `[]*model.User, error` | None |
| `GetUsersWithoutTeamPage(page int, perPage int)` | Retrieves a paginated list of users without any team. | `[]*model.User, error` | None |

### Authentication & Security APIs

| Function | Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `GenerateMfaSecret(userId string)` | Generates a new MFA secret and QR code for a user. | `*model.MfaSecret, error` | State |
| `ActivateMfa(userId string, token string)` | Activates multi-factor authentication for a user. | `error` | Database |
| `DeactivateMfa(userId string)` | Deactivates multi-factor authentication for a user. | `error` | Database |

### Profile & Media APIs

| Function | Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `GetProfileImage(user *model.User)` | Retrieves profile image bytes; falls back to generating a default image if missing. | `([]byte, bool, error)` | File (saves generated image) |
| `SanitizeProfile(user *model.User, isAdmin bool)` | Sanitizes a user profile based on admin privileges. | `None` (modifies in-place) | State |
| `GetSanitizeOptions(isAdmin bool)` | Retrieves sanitization options from config. | `map[string]bool` | None |

### Caching & State APIs

| Function | Purpose | Returns | Side Effects |
| :--- | :--- | :--- | :--- |
| `InvalidateCacheForUser(userId)` | Invalidates cached user data locally and across cluster nodes. | `None` | State, PubSub |
| `GetUsersEtag()` | Generates an ETag for cache validation of all users. | `string` | None |
| `GetUsersInTeamEtag(teamId string)` | Generates an ETag for cache validation of team members. | `string` | None |
| `GetUsersNotInTeamEtag(teamId string)` | Generates an ETag for cache validation of non-team members. | `string` | None |

---

## Utility Interfaces

### Password Validation
*   **Function:** `IsPasswordValidWithSettings(password string, settings *model.PasswordSettings) error`
    *   **Purpose:** Validates a password against explicit settings (length, lowercase, uppercase, number, symbol requirements).
    *   **Returns:** `*ErrInvalidPassword` (with specific error ID) or `nil`.

### Domain Validation
*   **Function:** `CheckUserDomain(user *model.User, allowedDomains string) bool`
*   **Function:** `CheckEmailDomain(email string, allowedDomains string) bool`
    *   **Purpose:** Validates if a user or email domain matches a list of allowed space-delimited domains.

### Username Availability
*   **Function:** `(us *UserService) IsUsernameTaken(username string) bool`
    *   **Purpose:** Checks if a username is already in use (validates format and queries store).

---

## Integration Points

### File Storage Integration
The module integrates with a file storage backend to manage user profile pictures.
*   **Interface:** `filestore.FileBackend`
*   **Methods:**
    *   `FileBackend()`: Constructs the backend instance based on configuration and license.
    *   `ReadFile(path string)`: Reads files from the backend.
    *   `writeFile(path string, reader io.Reader)`: Writes files to the backend.
*   **Behavior:** If a user has no uploaded picture, the service generates a default image (using `freetype` for rendering) and saves it to the file store.

### Cluster Messaging
*   **Mechanism:** `InvalidateCacheForUser` utilizes cluster messaging to ensure cache consistency across nodes.
*   **Behavior:** When a user is updated, the service publishes a message to invalidate cached user data on all cluster nodes.

### Persistence Layer (Store Interfaces)
The service relies on injected store interfaces for data persistence.
*   **Dependencies:**
    *   `store.UserStore`
    *   `store.SessionStore`
    *   `store.OAuthStore`
*   **Pattern:** Dependency Injection via `ServiceConfig`.

### MFA Integration
*   **Dependency:** `github.com/mattermost/mattermost/server/v8/platform/shared/mfa`
*   **Usage:** Used to generate secrets and validate tokens for multi-factor authentication.

---

## Data Structures & Types

### Service Configuration
*   **Type:** `ServiceConfig`
*   **Purpose:** Configuration struct for initializing `UserService`.
*   **Mandatory Fields:** `UserStore`, `SessionStore`, `OAuthStore`, `ConfigFn`, `LicenseFn`.
*   **Optional Fields:** `Metrics`, `Cluster`.

### User Creation Options
*   **Type:** `UserCreateOptions`
*   **Purpose:** Options struct for user creation.
*   **Fields:**
    *   `Guest` (bool): Flag indicating if the user is a guest.
    *   `FromImport` (bool): Flag indicating if the user is imported.

### Error Types
*   **Type:** `ErrInvalidPassword`
    *   **Fields:** `id` (string)
    *   **Methods:** `Error() string`, `Id() string`
*   **Standard Errors:** `AcceptedDomainError`, `UserStoreIsEmptyError`, `VerifyUserError`.

---

## Error Handling Strategy
*   **Wrapping:** Uses `github.com/pkg/errors` for error wrapping to preserve context.
*   **Specific Errors:** Returns explicit error types (e.g., `ErrInvalidPassword`) with specific IDs for localization and handling.
*   **Logging:** Logs warnings for non-critical failures (e.g., issues during cache invalidation or file generation).


---

## Summary

# Interfaces Documentation: `server/channels/app/users`
