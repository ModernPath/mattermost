# Use Cases: server/channels/app/password/hashers

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/password/hashers`

---

# Use Cases Documentation: Password Hashers Module

## Module Overview
This module provides the backend logic for secure password storage and verification within the Channels Core subsystem. It implements a strategy pattern for password hashing, supporting multiple algorithms (PBKDF2 and BCrypt) and managing the migration between legacy and current hashing standards. The module ensures that password operations adhere to security constraints, such as constant-time comparison and maximum length enforcement.

**Note:** This is a backend library module. There are no UI routes, controllers, or web event handlers present in the provided code. The "User" in these use cases refers to the calling system or developer utilizing this API to manage authentication credentials.

## User Roles and Personas
*   **Not explicitly defined in code.** The provided file analysis does not contain role-based access control (RBAC) logic or user persona definitions. The module exposes functions that are likely consumed by higher-level authentication services.

## Key User Journeys and Workflows

### 1. Secure Password Storage (Hashing)
This workflow is triggered when a new password is created or an existing one is updated.

*   **Workflow Steps:**
    1.  The system invokes the `Hash` function (exported in `hashers.go`) with a plain-text password.
    2.  The system retrieves the currently configured "latest" hasher (in production, this is `DefaultPBKDF2`).
    3.  The hasher validates that the password length does not exceed `PasswordMaxLengthBytes` (72 bytes).
    4.  The hasher generates a random salt.
    5.  The hasher derives a key using the specific algorithm (e.g., PBKDF2 with SHA256).
    6.  The system returns a PHC-formatted string containing the algorithm ID, parameters, salt, and hash.
*   **Business Rules:**
    *   Passwords longer than 72 bytes are rejected with an error (`ErrPasswordTooLong`).
    *   PBKDF2 work factors and key lengths must be strictly positive.
*   **Error Handling:**
    *   Returns explicit errors if salt generation fails or parameters are invalid.

### 2. User Authentication (Password Verification)
This workflow is triggered when a user attempts to log in or verify their credentials.

*   **Workflow Steps:**
    1.  The system invokes the `CompareHashAndPassword` function with a stored hash string and a plain-text password input.
    2.  The system invokes `GetHasherFromPHCString` to identify which algorithm was used to create the stored hash.
    3.  **Algorithm Identification Logic:**
        *   The system attempts to parse the string as a PHC format.
        *   If parsing succeeds and the ID is recognized (e.g., `pbkdf2-sha256`), the corresponding hasher is instantiated.
        *   If parsing fails or the ID is unknown, the system defaults to the legacy `BCrypt` hasher.
    4.  The selected hasher compares the input password against the stored hash.
    5.  **Security Constraint:** The comparison is performed in constant time (using `crypto/subtle`) to prevent timing attacks.
    6.  The system returns `nil` on success or `ErrMismatchedHashAndPassword` on failure.
*   **Business Rules:**
    *   Legacy BCrypt hashes (non-PHC compliant) are automatically detected and handled via the default fallback logic.
    *   Empty passwords are valid inputs for comparison (handled by BCrypt implementation).

### 3. Password Hash Migration (Algorithm Upgrade)
This workflow supports the business process of upgrading security standards over time without locking out users.

*   **Workflow Steps:**
    1.  During a successful authentication event (Workflow 2), the system checks the type of hasher used.
    2.  The system calls `IsLatestHasher` to compare the instance used for verification against the global `latestHasher`.
    3.  If the result is `false`, the system knows the password is stored using a legacy algorithm (e.g., BCrypt) or outdated parameters.
    4.  The system may then trigger a re-hashing of the plain-text password using the `Hash` function (Workflow 1) to update the stored credential to the latest standard.
*   **Business Rules:**
    *   The "latest" hasher is strictly enforced in production builds via `hashers_production.go` and cannot be changed at runtime.

### 4. Development and Testing Workflow
This workflow is specific to the development lifecycle to ensure performance during testing.

*   **Workflow Steps:**
    1.  Test code invokes `SetTestHasher` (only available in non-production builds).
    2.  The system overrides the global hasher with a `FastTestHasher` (PBKDF2 with work factor 1).
    3.  Subsequent calls to `Hash` or `CompareHashAndPassword` utilize the fast, low-security hasher.
    4.  Tests verify functionality and benchmark performance without the computational cost of production-strength hashing.
*   **Business Rules:**
    *   `SetTestHasher` will panic if called outside of a testing context.

## Business Process Flows

### Hasher Selection Flow
The following sequence illustrates how the system determines which algorithm to use for verifying a stored password.

```mermaid
sequenceDiagram
    participant System
    participant Hashers as hashers.go
    participant Parser as phcparser
    participant PBKDF2 as pbkdf2.go
    participant BCrypt as bcrypt.go

    System->>Hashers: GetHasherFromPHCString(storedHash)
    Hashers->>Parser: Parse(storedHash)

    alt Valid PHC String
        Parser-->>Hashers: PHC Object (ID: pbkdf2-sha256)
        Hashers->>PBKDF2: NewPBKDF2FromPHC(PHC Object)
        PBKDF2-->>System: PBKDF2 Instance
    else Invalid PHC or Unknown ID
        Hashers->>BCrypt: getOriginalHasher()
        BCrypt-->>System: BCrypt Instance (Legacy)
    end

    System->>System: CompareHashAndPassword(hasher, password)
```

## Feature Descriptions

*   **Multi-Algorithm Support:** The system supports both PBKDF2 (current default) and BCrypt (legacy) simultaneously, allowing for seamless migration.
*   **PHC String Formatting:** New hashes are stored in the PHC (Password Hashing Competition) string format, which standardizes the representation of algorithm IDs, parameters, salts, and hashes.
*   **Configurable Security Parameters:** The PBKDF2 implementation allows configuration of work factors and key lengths, though production builds enforce specific secure defaults.
*   **Test Acceleration:** Provides a specific build-tagged feature to swap the production hasher for a low-cost variant during automated testing.

## Edge Cases and Error Handling

*   **Password Too Long:** If a password exceeds `PasswordMaxLengthBytes` (72 bytes), the `Hash` and `CompareHashAndPassword` methods return `ErrPasswordTooLong`.
*   **Invalid Hasher Parameters:** When creating a custom PBKDF2 hasher via `NewPBKDF2`, passing a work factor or key length that is not strictly positive returns an error.
*   **Salt Generation Failure:** If the underlying cryptographic random number generator fails during `Hash`, an error is returned.
*   **Malformed Stored Hashes:** If a stored hash string cannot be parsed, the system defaults to the BCrypt implementation to maintain backward compatibility rather than failing the authentication attempt.

## Common Usage Patterns

*   **Facade Usage:** Callers typically use the top-level convenience functions `Hash` and `CompareHashAndPassword` in `hashers.go` rather than instantiating specific hasher structs directly.
*   **Migration Pattern:** Callers inspect the result of `IsLatestHasher` after a successful comparison to determine if the stored credential needs to be updated to the latest algorithm.


---

## Summary

# Use Cases Documentation: Password Hashers Module
