# Data Models: server/channels/app/password/hashers

**Tier:** module
**Angle:** data_models
**Target:** `server/channels/app/password/hashers`

---

# Data Models Documentation

## Module Overview
The module `server/channels/app/password/hashers` provides data structures and interfaces for managing password hashing configurations within the Channels Core subsystem. It focuses on the in-memory representation of hashing algorithms (PBKDF2, BCrypt) and the validation of password hash strings formatted according to the PHC (Password Hashing Competition) standard.

**Note:** This module does not define database schemas, migration files, or persistence layers. It operates on in-memory data structures and relies on the internal `phcparser` package for interpreting serialized hash strings.

---

## Data Structures & Entities

### Interfaces

#### `PasswordHasher`
*   **Type:** Interface
*   **Defined In:** `server/channels/app/password/hashers/hashers.go`
*   **Description:** Defines the contract for all password hashing algorithms. It requires implementations to support PHC string format compliance.
*   **Methods:**
    *   `Hash`: Generates a PHC-compliant hash string.
    *   `CompareHashAndPassword`: Securely compares a hash against a password.
    *   `IsPHCValid`: Validates if a parsed PHC object matches the hasher's configuration.

### Structs

#### `PBKDF2`
*   **Type:** Struct
*   **Defined In:** `server/channels/app/password/hashers/pbkdf2.go`
*   **Description:** Represents the configuration and state for the PBKDF2 password hasher.
*   **Attributes:**
    *   Work factor (iterations)
    *   Key length (derived key size)
    *   Precomputed PHC header
*   **Role:** Encapsulates the parameters required to generate and verify PBKDF2 hashes.

#### `BCrypt`
*   **Type:** Struct
*   **Defined In:** `server/channels/app/password/hashers/bcrypt.go`
*   **Description:** Implements the `PasswordHasher` interface using the bcrypt algorithm.
*   **Attributes:**
    *   Fixed cost parameter (defined by constant `BCryptCost`)
*   **Role:** Provides a wrapper around the standard bcrypt library, adapting it to the application's interface.

### Global Variables

#### `testHasher`
*   **Type:** Variable
*   **Defined In:** `server/channels/app/password/hashers/hashers_dev.go`
*   **Description:** Global variable holding a `PasswordHasher` instance used to override the production hasher in non-production builds.
*   **Scope:** Available only in development/test contexts (protected by build tags).

---

## Constants & Constraints

| Constant Name | Type | Value | Context | Defined In |
| :--- | :--- | :--- | :--- | :--- |
| `PasswordMaxLengthBytes` | Int | 72 | Maximum allowed size for passwords in bytes. Enforced across all hashers. | `hashers.go` |
| `BCryptCost` | Int | 10 | The fixed cost parameter used for BCrypt hashing operations. | `bcrypt.go` |

---

## Data Validation Rules

The following validation rules are explicitly enforced within the module's data structures and methods:

1.  **PBKDF2 Parameter Validation**
    *   **Rule:** Work factor must be strictly positive.
    *   **Location:** `NewPBKDF2` function.
    *   **Type:** Constraint

2.  **PBKDF2 Key Length Validation**
    *   **Rule:** Key length must be strictly positive.
    *   **Location:** `NewPBKDF2` function.
    *   **Type:** Constraint

3.  **Password Length Validation**
    *   **Rule:** Password length cannot exceed `PasswordMaxLengthBytes` (72 bytes).
    *   **Location:** `PBKDF2.Hash`, `PBKDF2.CompareHashAndPassword`, `BCrypt.Hash`, `BCrypt.CompareHashAndPassword`.
    *   **Type:** Validation

4.  **Constant-Time Comparison**
    *   **Rule:** Password comparison must use constant-time comparison to prevent timing attacks.
    *   **Location:** `PBKDF2.CompareHashAndPassword` method.
    *   **Type:** Security Constraint

5.  **PHC Compliance**
    *   **Rule:** BCrypt hashes are explicitly not PHC-compliant.
    *   **Location:** `BCrypt.IsPHCValid` method.
    *   **Type:** Constraint

---

## Entity Relationships

The module follows a Strategy pattern where concrete structs implement a common interface.

```mermaid
classDiagram
    %% Interface
    class PasswordHasher {
        <<interface>>
        +Hash(string, error)
        +CompareHashAndPassword(string, string) error
        +IsPHCValid(*PHC) bool
    }

    %% Concrete Implementations
    class PBKDF2 {
        +work factor
        +key length
        +precomputed PHC header
        +Hash(string, error)
        +CompareHashAndPassword(string, string) error
        +IsPHCValid(*PHC) bool
    }

    class BCrypt {
        +cost (10)
        +Hash(string, error)
        +CompareHashAndPassword(string, string) error
        +IsPHCValid(*PHC) bool
    }

    %% Relationships
    PasswordHasher <|.. PBKDF2 : implements
    PasswordHasher <|.. BCrypt : implements

    %% Dependencies (External/Internal)
    class PHCParser {
        <<external dependency>>
        phcparser
    }

    PBKDF2 ..> PHCParser : uses for parsing
    PasswordHasher ..> PHCParser : uses for parsing
```

---

## Persistence & Schemas

*   **Database Schemas:** Not determined from available code. No schema or migration files were present in the analysis data.
*   **Caching:** Not determined from available code. No caching logic was evident in the provided file analysis.
*   **Data Migration:** The module supports algorithm migration logic via `GetHasherFromPHCString`, which identifies legacy hashes (defaulting to BCrypt if parsing fails), but no specific database migration scripts or table schemas are defined within this module.

---

## Dependencies

*   **Internal:**
    *   `github.com/mattermost/mattermost/server/v8/channels/app/password/phcparser`: Used for parsing and validating PHC formatted strings.
*   **External/Runtime:**
    *   `crypto/pbkdf2`, `crypto/sha256`: Core cryptographic functions for PBKDF2.
    *   `golang.org/x/crypto/bcrypt`: Core cryptographic library for BCrypt.


---

## Summary

# Data Models Documentation
