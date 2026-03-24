# Code Structure: server/channels/app/password/hashers

**Tier:** module
**Angle:** code_structure
**Target:** `server/channels/app/password/hashers`

---

# Code Structure Documentation: `server/channels/app/password/hashers`

## Module Overview
This module is a Go package (`hashers`) within the Channels Core subsystem that implements a pluggable architecture for password hashing. It utilizes the **Strategy Pattern** to abstract different hashing algorithms behind a common `PasswordHasher` interface. The module is organized to support algorithm migration (via PHC string parsing) and conditional compilation for distinct production and development behaviors.

## Directory Structure
The module consists of 9 files organized by core logic, concrete implementations, build-specific variants, and test suites.

```
server/channels/app/password/hashers/
├── hashers.go                  # Core interface definition, orchestration, and factory logic
├── pbkdf2.go                   # Concrete implementation of PBKDF2-HMAC-SHA256
├── bcrypt.go                   # Concrete implementation wrapping golang.org/x/crypto/bcrypt
├── hashers_production.go       # Production build variant (enforces latest hasher)
├── hashers_dev.go              # Development build variant (allows test hasher injection)
├── hashers_test.go             # Unit tests for orchestration and factory logic
├── pbkdf2_test.go              # Unit tests for PBKDF2 implementation
├── bcrypt_test.go              # Unit tests for BCrypt implementation
└── hashers_dev_test.go         # Unit tests for development utilities and benchmarks
```

## Architectural Patterns

### Strategy Pattern
The module defines a `PasswordHasher` interface in `hashers.go` which establishes the contract for all hashing implementations.
*   **Interface:** `PasswordHasher`
*   **Concrete Strategies:** `PBKDF2` (in `pbkdf2.go`) and `BCrypt` (in `bcrypt.go`).
*   **Context:** The package-level functions in `hashers.go` (e.g., `Hash`, `CompareHashAndPassword`) act as the context, utilizing the active strategy.

### Factory Pattern
The module determines which hashing strategy to use based on stored data.
*   **Factory Function:** `GetHasherFromPHCString` (in `hashers.go`).
*   **Logic:** Parses a PHC-formatted string and instantiates the specific `PasswordHasher` implementation that generated it. If parsing fails or the ID is unknown, it defaults to a legacy `BCrypt` instance.

### Conditional Compilation
The module separates production and testing behaviors using Go build tags.
*   **Production:** `hashers_production.go` implements `getLatestHasher` to strictly return the configured latest secure hasher.
*   **Development:** `hashers_dev.go` implements `getLatestHasher` to return a globally settable `testHasher` if present, allowing for test doubles.

### Test Double Pattern
Development utilities provide a "Fast Test Hasher" to improve test execution performance.
*   **Implementation:** `FastTestHasher` (in `hashers_dev.go`) returns a `PBKDF2` instance with a work factor of 1 (vs 600,000 in production).

## Key Components & Responsibilities

### 1. Core Abstraction (`hashers.go`)
*   **`PasswordHasher` Interface:** Defines methods `Hash`, `CompareHashAndPassword`, and `IsPHCValid`.
*   **Constants:** Defines `PasswordMaxLengthBytes` (72).
*   **Errors:** Defines global errors `ErrPasswordTooLong` and `ErrMismatchedHashAndPassword`.
*   **Orchestration Functions:**
    *   `Hash`: Convenience wrapper using the latest hasher.
    *   `CompareHashAndPassword`: Convenience wrapper using the latest hasher.
    *   `IsLatestHasher`: Checks if a given hasher matches the current default.

### 2. PBKDF2 Implementation (`pbkdf2.go`)
*   **`PBKDF2` Struct:** Encapsulates work factor, key length, and precomputed PHC header.
*   **Configuration:** Supports default parameters via `DefaultPBKDF2` or custom parameters via `NewPBKDF2`.
*   **PHC Compliance:** Fully implements PHC string format serialization and validation (`IsPHCValid`, `NewPBKDF2FromPHC`).
*   **Security:** Enforces constant-time comparison via `crypto/subtle`.

### 3. BCrypt Implementation (`bcrypt.go`)
*   **`BCrypt` Struct:** Wraps the external `golang.org/x/crypto/bcrypt` library.
*   **Adapter Role:** Translates standard bcrypt errors to application-specific errors.
*   **Constraints:** Uses a fixed cost parameter (`BCryptCost` = 10). Explicitly marks itself as non-PHC-compliant (`IsPHCValid` always returns false).

### 4. Build Variants
*   **`hashers_production.go`:** Provides `getLatestHasher` which returns the global `latestHasher` variable.
*   **`hashers_dev.go`:** Provides `getLatestHasher` (returns `testHasher` if set), `SetTestHasher` (panics if called outside test context), and `FastTestHasher`.

## Dependency Graph

### Internal Dependencies
The module relies on a sibling package for parsing hash strings:
*   `github.com/mattermost/mattermost/server/v8/channels/app/password/phcparser`
    *   Used by: `hashers.go`, `pbkdf2.go`, `bcrypt.go`, and their respective test files.

### External Dependencies
*   `golang.org/x/crypto/bcrypt`
    *   Used by: `bcrypt.go`
*   `github.com/stretchr/testify/require`
    *   Used by: All test files (`*_test.go`)

### Runtime Dependencies (Standard Library)
*   `crypto/pbkdf2`, `crypto/rand`, `crypto/sha256`, `crypto/subtle`: Used by `pbkdf2.go` for cryptographic operations.
*   `encoding/base64`, `fmt`, `io`, `strconv`, `strings`: Used for string manipulation and formatting.
*   `testing`: Used by test files and `hashers_dev.go`.

## Component Relationships

```mermaid
classDiagram
    class PasswordHasher {
        <<interface>>
        +Hash(password) (string, error)
        +CompareHashAndPassword(hash, password) error
        +IsPHCValid(phc) bool
    }

    class PBKDF2 {
        +workFactor int
        +keyLength int
        +Hash(password) (string, error)
        +CompareHashAndPassword(hash, password) error
        +IsPHCValid(phc) bool
    }

    class BCrypt {
        +Hash(password) (string, error)
        +CompareHashAndPassword(hash, password) error
        +IsPHCValid(phc) bool
    }

    class "hashers.go (Factory)" {
        +GetHasherFromPHCString(str) (PasswordHasher, error)
        +Hash(password) (string, error)
        +CompareHashAndPassword(hash, password) error
    }

    class "phcparser (Internal)" {
        +Parse(str) (PHC, error)
    }

    PasswordHasher <|.. PBKDF2 : implements
    PasswordHasher <|.. BCrypt : implements
    "hashers.go (Factory)" ..> PasswordHasher : uses
    "hashers.go (Factory)" ..> "phcparser (Internal)" : imports
    PBKDF2 ..> "phcparser (Internal)" : imports
    BCrypt ..> "phcparser (Internal)" : imports
```

## Build Configuration & Tooling

### Build Tags
The module utilizes Go build constraints to separate environment-specific code:
*   **Production Logic:** `hashers_production.go` is included in standard builds.
*   **Development Logic:** `hashers_dev.go` and `hashers_dev_test.go` are excluded from production builds, allowing test-specific globals (`testHasher`) and functions (`SetTestHasher`) to exist without impacting production binaries.

### Testing Strategy
*   **Unit Tests:** Located in `hashers_test.go`, `pbkdf2_test.go`, and `bcrypt_test.go`.
*   **Table-Driven Testing:** Extensively used in `pbkdf2_test.go` and `bcrypt_test.go` to validate various input scenarios (empty passwords, max length, mismatched hashes).
*   **Benchmarking:** Performance benchmarks are present in `hashers_test.go` (`BenchmarkDefaultHasher`) and `hashers_dev_test.go` (`BenchmarkFastTestHasher`).


---

## Summary

# Code Structure Documentation: `server/channels/app/password/hashers`
