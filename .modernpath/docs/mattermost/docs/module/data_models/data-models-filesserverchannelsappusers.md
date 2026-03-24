# Data Models: server/channels/app/users

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/users`

---

# Data Models Documentation

## Module Overview
The `server/channels/app/users` module implements the Service Layer for user data management within the Channels Core subsystem. It does not define database schemas directly but operates as an intermediary between business logic and the persistence layer (Store).

The module is responsible for:
*   **Data Orchestration:** Coordinating data access through `UserStore`, `SessionStore`, and `OAuthStore` interfaces.
*   **Data Transformation:** Sanitizing user profiles based on permissions and generating profile images.
*   **Validation:** Enforcing password complexity and email domain constraints.
*   **Persistence Management:** Handling file storage for profile images and cache invalidation.

**Note:** The core entity `model.User` is imported from `github.com/mattermost/mattermost/server/public/model`. Its schema is defined outside this module.

---

## Defined Data Structures

This section documents the data structures explicitly defined within the module's Go files.

### Service Configuration & Core

#### `ServiceConfig`
**File:** `server/channels/app/users/service.go`
**Type:** Struct
**Description:** Configuration object used to initialize the `UserService`, enforcing mandatory dependencies via validation.

**Attributes:**
| Name | Type | Description |
| :--- | :--- | :--- |
| `UserStore` | `store.UserStore` | Mandatory. Interface for user data persistence. |
| `SessionStore` | `store.SessionStore` | Mandatory. Interface for session data persistence. |
| `OAuthStore` | `store.OAuthStore` | Mandatory. Interface for OAuth data persistence. |
| `ConfigFn` | `func() *model.Config` | Mandatory. Function to retrieve configuration. |
| `LicenseFn` | `func() *model.License` | Mandatory. Function to retrieve license information. |
| `Metrics` | `einterfaces.MetricsInterface` | Optional. Interface for metrics reporting. |
| `Cluster` | `einterfaces.ClusterInterface` | Optional. Interface for cluster messaging. |

#### `UserService`
**File:** `server/channels/app/users/service.go`
**Type:** Struct
**Description:** The central service struct holding references to data stores and configuration providers.

**Attributes:**
| Name | Type | Description |
| :--- | :--- | :--- |
| `store` | `store.UserStore` | User data persistence layer. |
| `sessionStore` | `store.SessionStore` | Session data persistence layer. |
| `oauthStore` | `store.OAuthStore` | OAuth data persistence layer. |
| `config` | `func() *model.Config` | Configuration provider function. |
| `license` | `func() *model.License` | License provider function. |
| `metrics` | `einterfaces.MetricsInterface` | Metrics reporter. |
| `cluster` | `einterfaces.ClusterInterface` | Cluster messaging interface. |

### Input & Operation Models

#### `UserCreateOptions`
**File:** `server/channels/app/users/users.go`
**Type:** Struct
**Description:** Options struct passed during user creation to control specific behaviors.

**Attributes:**
| Name | Type | Description |
| :--- | :--- | :--- |
| `Guest` | `bool` | Flag indicating if the user should be created as a guest. |
| `FromImport` | `bool` | Flag indicating if the user is being created via an import process. |

### Error Data Structures

#### `ErrInvalidPassword`
**File:** `server/channels/app/users/errors.go`
**Type:** Struct
**Description:** Custom error type used to return specific error IDs for password validation failures.

**Attributes:**
| Name | Type | Description |
| :--- | :--- | :--- |
| `id` | `string` | Identifier for the specific validation error (e.g., length, complexity). |

**Methods:**
*   `Error() string`: Returns the string representation of the error.
*   `Id() string`: Returns the error ID.

### Test Infrastructure

#### `TestHelper`
**File:** `server/channels/app/users/helper_test.go`
**Type:** Struct
**Description:** Test fixture struct containing initialized services and references for testing.

**Attributes:**
| Name | Type | Description |
| :--- | :--- | :--- |
| `Service` | `*users.UserService` | The user service instance under test. |
| `Config` | `*config.ConfigStore` | Configuration store for the test environment. |
| `Store` | `store.Store` | Database store for the test environment. |
| `Context` | `*request.Context` | Request context. |
| `BasicUser` / `BasicUser2` | `*model.User` | References to standard test users. |
| `SystemAdminUser` | `*model.User` | Reference to a system admin test user. |

---

## Data Persistence & Storage

The module abstracts persistence through Store interfaces and a File Backend.

### Store Interfaces
The module relies on the following interfaces for data persistence (defined in `github.com/mattermost/mattermost/server/v8/channels/store`):
*   **UserStore:** Handles CRUD operations for `model.User` objects, including retrieval by ID, username, email, auth data, and remote IDs. Also handles team membership queries.
*   **SessionStore:** Manages user session data.
*   **OAuthStore:** Manages OAuth-related data.

### Profile Image Storage
**File:** `server/channels/app/users/profile_picture.go`

Profile images are managed using a `filestore.FileBackend`.
*   **Retrieval:** The `GetProfileImage` method attempts to read an image from the file backend. If no image exists (indicated by `LastPictureUpdate == 0`) or the driver is unconfigured, it generates a default image.
*   **Generation:** The `createProfileImage` function dynamically generates a PNG image (128x128 pixels) containing the user's initial on a colored background. The color is determined by a hash of the user's ID.
*   **Persistence:** Generated default images are written to the file backend via the `writeFile` method.

### Embedded Data
**File:** `server/channels/app/users/bot_default_image.go`

*   **`botDefaultImage`**: A `[]byte` variable containing an embedded PNG image (`bot_default_icon.png`) used as the default avatar for bot accounts.

---

## Data Validation & Sanitization

### Profile Sanitization
**File:** `server/channels/app/users/utils.go`

The module implements data privacy controls through profile sanitization.
*   **Logic:** The `SanitizeProfile` method removes sensitive fields from a user object before returning it to the requester.
*   **Admin Privilege:** Admin users receive full profile details.
*   **Restricted Fields:** For non-admin users, the following fields are stripped:
    *   `email`
    *   `fullname`
    *   `authservice`
    *   `authdata`

### Password Validation
**File:** `server/channels/app/users/password.go`

Password validation is performed against `model.PasswordSettings`.
*   **Constraints Validated:**
    *   Minimum length (`settings.MinimumLength`).
    *   Maximum length (`model.PasswordMaximumLength`).
    *   Lowercase character presence (if `settings.Lowercase` is true).
    *   Uppercase character presence (if `settings.Uppercase` is true).
    *   Numeric character presence (if `settings.Number` is true).
    *   Symbol character presence (if `settings.Symbol` is true).

### Domain Validation
**File:** `server/channels/app/users/utils.go`

*   **Function:** `CheckEmailDomain` validates that an email address ends with a domain from a configured list of allowed domains.
*   **Logic:** Normalizes the domain list (replacing `@` and `,` with spaces, trimming whitespace, lowercasing) and checks for a suffix match.

---

## Data Constraints & Constants

**File:** `server/channels/app/users/constants.go`

| Constant | Value | Description |
| :--- | :--- | :--- |
| `TokenPasswordRecovery` | `"password_recovery"` | Token type identifier for password recovery flows. |
| `TokenEmailVerification` | `"email_verification"` | Token type identifier for email verification flows. |
| `TokenInvite` | `"invite"` | Token type identifier for user invitation flows. |
| `InvitationExpiryTime` | `172800000` | Expiration time for invitation tokens in milliseconds (48 hours). |

---

## Data Caching Strategy

**File:** `server/channels/app/users/users.go`

The module implements caching strategies to optimize data retrieval:
*   **ETag Generation:** Functions like `GetUsersEtag`, `GetUsersInTeamEtag`, and `GetUsersNotInTeamEtag` generate unique identifiers for user datasets to support cache validation (HTTP 304 responses).
*   **Cache Invalidation:** The `InvalidateCacheForUser` method handles cache invalidation. It clears local cache entries and publishes a message via the `Cluster` interface to ensure cache consistency across the distributed system.


---

## Summary

# Data Models Documentation
