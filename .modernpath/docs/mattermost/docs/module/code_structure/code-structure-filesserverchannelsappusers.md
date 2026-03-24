# Code Structure: server/channels/app/users

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/users`

---

# Code Structure Documentation: `server/channels/app/users`

## Module Overview
The `users` module is a core component of the Channels Core subsystem, implemented in Go. It is organized as a **Service Layer** that encapsulates business logic for user lifecycle management. The module centers around the `UserService` struct, which coordinates operations for user creation, retrieval, updates, authentication, and profile management. It delegates persistence to a store layer and integrates with subsystems for MFA, caching, and file storage.

The module comprises 14 files, including core service implementations, utility functions, error definitions, and a comprehensive test suite using table-driven and integration testing patterns.

## Directory Structure
The module is flat within the `app/users` directory. Files are organized by responsibility:

*   **Core Service & Logic**
    *   `service.go`: Defines the `UserService` struct and constructor (`New`).
    *   `users.go`: Implements the primary business logic methods (CRUD, MFA, Promotions).
*   **Feature-Specific Logic**
    *   `profile_picture.go`: Handles profile image retrieval, generation, and storage.
    *   `password.go`: Implements password validation logic.
    *   `utils.go`: Provides utility functions for domain validation and profile sanitization.
*   **Configuration & Constants**
    *   `constants.go`: Defines token types and expiration times.
    *   `errors.go`: Defines custom error types and sentinel errors.
*   **Assets**
    *   `bot_default_image.go`: Embeds the default bot icon image using Go's `embed` directive.
*   **Testing Infrastructure**
    *   `main_test.go`: Global test setup and teardown.
    *   `helper_test.go`: Defines `TestHelper` fixture for database and config setup.
    *   `users_test.go`: Integration tests for user management.
    *   `service_test.go`: Unit tests for service initialization.
    *   `password_test.go`: Table-driven tests for password validation.
    *   `profile_picture_test.go`: Unit tests for image generation.

## Module Organization & Naming Conventions

### Architectural Patterns
*   **Service Layer Pattern**: The `UserService` struct acts as the central orchestrator. Methods like `CreateUser`, `GetUser`, and `UpdateUser` contain business logic and delegate data access to an injected store interface.
*   **Dependency Injection**: The `UserService` is instantiated via a `New` constructor function that accepts a `ServiceConfig` struct. This struct distinguishes between mandatory dependencies (UserStore, SessionStore, OAuthStore, ConfigFn, LicenseFn) and optional ones (Metrics, Cluster).
*   **Repository/Store Pattern**: Business logic methods interact with data persistence through `us.store` (e.g., `us.store.User()`), abstracting the underlying database implementation.
*   **Options Pattern**: The `UserCreateOptions` struct is used to pass optional flags (e.g., `Guest`, `FromImport`) to user creation functions.

### Naming Conventions
*   **Public Methods**: Exported functions use PascalCase (e.g., `CreateUser`, `GetProfileImage`).
*   **Private Helpers**: Internal implementation details use camelCase (e.g., `createUser`, `verifyUserEmail`, `sanitizeProfiles`).
*   **Interface Segregation**: Dependencies are injected as specific interfaces or structs (e.g., `store.UserStore`, `mfa.MfaService`) rather than a monolithic dependency.

## Key Components

### 1. `UserService` (service.go, users.go)
*   **Type**: Struct
*   **Responsibility**: Primary entry point for user operations. It holds references to stores, configuration providers, and optional services like MFA and cluster messaging.
*   **Key Methods**:
    *   Lifecycle: `CreateUser`, `UpdateUser`, `DemoteUserToGuest`.
    *   Retrieval: `GetUser`, `GetUserByEmail`, `GetUsersInTeam`, `GetUsersPage`.
    *   Security: `GenerateMfaSecret`, `ActivateMfa`, `isPasswordValid`.
    *   Cache/State: `InvalidateCacheForUser`.

### 2. `ServiceConfig` (service.go)
*   **Type**: Struct
*   **Responsibility**: Configuration object used to initialize the `UserService`. It enforces that mandatory dependencies are present via a `validate()` method.

### 3. `UserCreateOptions` (users.go)
*   **Type**: Struct
*   **Responsibility**: Encapsulates options for user creation, specifically boolean flags for `Guest` and `FromImport`.

### 4. `TestHelper` (helper_test.go)
*   **Type**: Struct
*   **Responsibility**: Test fixture that manages the testing environment, including database connections, config stores, and helper methods to generate basic users, admins, and guests.

### 5. `ErrInvalidPassword` (errors.go)
*   **Type**: Struct
*   **Responsibility**: Custom error type that implements the standard `error` interface while carrying a specific `Id` field for granular error identification and localization.

## Dependency Graph

### External Dependencies
*   **Error Handling**: `github.com/pkg/errors` (used for error wrapping in `users.go`).
*   **Testing**: `github.com/stretchr/testify/require`, `github.com/stretchr/testify/assert` (used across test files).
*   **Image Processing**: `github.com/golang/freetype`, `github.com/golang/freetype/truetype`, `golang.org/x/image/font` (used in `profile_picture.go`).

### Internal Dependencies
*   **Models**: `github.com/mattermost/mattermost/server/public/model` (ubiquitous across the module).
*   **Storage**: `github.com/mattermost/mattermost/server/v8/channels/store` (accessed via `UserService`).
*   **Shared Libraries**:
    *   `github.com/mattermost/mattermost/server/public/shared/i18n`
    *   `github.com/mattermost/mattermost/server/public/shared/mlog`
    *   `github.com/mattermost/mattermost/server/public/shared/request`
*   **Platform Services**:
    *   `github.com/mattermost/mattermost/server/v8/platform/shared/mfa`
    *   `github.com/mattermost/mattermost/server/v8/platform/shared/filestore`
*   **Configuration**: `github.com/mattermost/mattermost/server/v8/config`
*   **Utilities**: `github.com/mattermost/mattermost/server/v8/channels/utils/fileutils`

## Code Patterns & Architectural Decisions

### 1. Configuration-Driven Sanitization
In `utils.go`, the `GetSanitizeOptions` method retrieves configuration settings to determine which user profile fields (e.g., email, fullname) should be exposed. The `sanitizeProfiles` method applies these rules, modifying data based on whether the requester is an admin.

### 2. Facade Pattern for File Operations
In `profile_picture.go`, the `UserService` exposes methods like `GetProfileImage` and `ReadFile`. These methods abstract the complexity of interacting with the `filestore.FileBackend`, handling fallback logic (generating a default image if none exists) and file I/O operations transparently.

### 3. Static Validation Methods
The `password.go` file defines `IsPasswordValidWithSettings` as a static function that accepts a `model.PasswordSettings` argument. This allows validation logic to be reused without requiring a full `UserService` instance, while the instance method `isPasswordValid` wraps this for convenience using the service's current config.

### 4. Resource Embedding
The `bot_default_image.go` file utilizes Go's `//go:embed` directive to compile a static asset (`bot_default_icon.png`) directly into the binary. This ensures the default bot avatar is always available without requiring external file access.

### 5. Table-Driven Testing
In `password_test.go`, the `TestIsPasswordValidWithSettings` function demonstrates the table-driven testing pattern common in Go. It defines a slice of test cases (structures with input, expected output, and names) and iterates over them to run sub-tests, ensuring comprehensive coverage of validation rules.

## Layering
The module exhibits a clear separation of concerns:

1.  **Service Layer** (`users.go`, `service.go`): Contains business logic, workflow orchestration (e.g., first user admin promotion), and state management.
2.  **Utility/Helper Layer** (`utils.go`, `password.go`, `profile_picture.go`): Contains stateless or semi-stateless logic supporting the service layer (validation, formatting, generation).
3.  **Data Access Layer**: Accessed via interfaces defined in `github.com/mattermost/mattermost/server/v8/channels/store`. The service layer calls methods like `us.store.User().Save()` but does not implement SQL or storage logic itself.
4.  **Test Layer**: Distinct files ending in `_test.go` that rely on the `TestHelper` fixture to spin up isolated environments for validation.

## Mermaid Diagram

```mermaid
classDiagram
    class ServiceConfig {
        +UserStore
        +SessionStore
        +OAuthStore
        +ConfigFn
        +LicenseFn
        +validate() error
    }

    class UserService {
        +store
        +config()
        +New() *UserService
        +CreateUser() *model.User
        +GetUser() *model.User
        +UpdateUser() *model.UserUpdate
        +GetProfileImage() []byte
        +InvalidateCacheForUser()
        +isPasswordValid() error
    }

    class UserCreateOptions {
        +bool Guest
        +bool FromImport
    }

    class ErrInvalidPassword {
        +string id
        +Error() string
        +Id() string
    }

    class TestHelper {
        +Service
        +Store
        +Config
        +Setup() *TestHelper
        +InitBasic() *TestHelper
        +CreateUser() *model.User
    }

    class Store {
        <<interface>>
        User()
        Session()
    }

    class FileBackend {
        <<interface>>
        ReadFile()
        WriteFile()
    }

    ServiceConfig --> UserService : creates
    UserService --> Store : uses
    UserService --> FileBackend : uses (profile_picture.go)
    UserService --> UserCreateOptions : uses
    UserService --> ErrInvalidPassword : returns
    TestHelper --> UserService : wraps
    TestHelper --> Store : configures
```


---

## Summary

# Code Structure Documentation: `server/channels/app/users`
