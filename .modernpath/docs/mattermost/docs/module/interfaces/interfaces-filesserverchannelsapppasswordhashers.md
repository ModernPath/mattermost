# Interfaces: server/channels/app/password/hashers

**Tier:** module
**Angle:** interfaces
**Target:** `server/channels/app/password/hashers`

---

# Interfaces Documentation: `server/channels/app/password/hashers`

## Overview
This module provides the cryptographic interfaces and concrete implementations for password hashing within the Channels Core subsystem. It defines a standard abstraction (`PasswordHasher`) that supports multiple algorithms (PBKDF2, BCrypt) and facilitates algorithm migration via PHC (Password Hashing Competition) string formatting.

The module acts as a security library integration point, wrapping standard Go crypto libraries and an internal PHC parser to provide a unified API for password storage and verification.

## Core Interface Definition

### `PasswordHasher`
Defined in `hashers.go`, this interface establishes the contract for all password hashing algorithms.

**Methods:**
*   **`Hash(password string) (string, error)`**
    *   Generates a hash string for the given password.
    *   **Return:** PHC formatted hash string (or BCrypt format) and an error.
*   **`CompareHashAndPassword(hash string, password string) error`**
    *   Securely compares a stored hash against a plain-text password.
    *   **Constraint:** Must use constant-time comparison to prevent timing attacks.
    *   **Return:** `nil` if match, `ErrMismatchedHashAndPassword` (or specific error) if mismatch.
*   **`IsPHCValid(phc *phcparser.PHC) bool`**
    *   Validates if a parsed PHC object matches the hasher's configuration and algorithm ID.

## Public API

### Factory & Utility Functions
Located in `hashers.go`.

*   **`GetHasherFromPHCString(phcString string) (PasswordHasher, *phcparser.PHC, error)`**
    *   Parses a PHC string and returns the specific `PasswordHasher` implementation that generated it.
    *   **Fallback Behavior:** If parsing fails or the function ID is unknown, it defaults to treating the input as a legacy BCrypt hash.
*   **`Hash(password string) (string, error)`**
    *   Convenience function that hashes a password using the currently configured "latest" hasher.
*   **`CompareHashAndPassword(hash string, password string) error`**
    *   Convenience function that compares a PHC hash against a password using the latest hasher.
*   **`IsLatestHasher(hasher PasswordHasher) bool`**
    *   Checks if a given hasher instance is the one currently configured as the latest.

### PBKDF2 Implementation API
Located in `pbkdf2.go`.

*   **`DefaultPBKDF2() PBKDF2`**
    *   Returns a `PBKDF2` instance initialized with default secure parameters (SHA256, work factor 600000, key length 32).
*   **`NewPBKDF2(workFactor int, keyLength int) (PBKDF2, error)`**
    *   Creates a new `PBKDF2` instance with specific parameters.
    *   **Validation:** Work factor and key length must be strictly positive.
*   **`NewPBKDF2FromPHC(phc *phcparser.PHC) (PBKDF2, error)`**
    *   Reconstructs a `PBKDF2` instance from a parsed PHC object.

### BCrypt Implementation API
Located in `bcrypt.go`.

*   **`NewBCrypt() BCrypt`**
    *   Constructor that returns a new BCrypt instance.
    *   **Constraint:** Uses a fixed cost parameter of 10.

### Development/Testing API
Located in `hashers_dev.go` (Build tag restricted).

*   **`SetTestHasher(hasher PasswordHasher)`**
    *   Overrides the production hasher with a test instance.
    *   **Constraint:** Panics if called outside of a test context.
*   **`FastTestHasher() PasswordHasher`**
    *   Returns a PBKDF2 hasher with minimal work factor (1) for fast test execution.

## Data Formats & Protocols

### PHC String Format
*   **Description:** The module utilizes the PHC (Password Hashing Competition) string format for serialization and interoperability of password hashes (specifically for PBKDF2).
*   **Integration:** The module relies on the internal `github.com/mattermost/mattermost/server/v8/channels/app/password/phcparser` package to parse and validate these strings.
*   **Exception:** The BCrypt implementation explicitly notes that it is **not** PHC-compliant, despite a similar output format.

## Integration Points & Dependencies

### Internal Dependencies
*   **`github.com/mattermost/mattermost/server/v8/channels/app/password/phcparser`**
    *   **Purpose:** Used by `hashers.go`, `pbkdf2.go`, and `bcrypt.go` to parse and validate PHC formatted strings.
    *   **Role:** Provides the data structure (`*phcparser.PHC`) used for interoperability between hashers.

### External Dependencies
*   **`golang.org/x/crypto/bcrypt`**
    *   **Purpose:** Used by `bcrypt.go` to perform the underlying BCrypt hashing operations.
    *   **Role:** Provides the core cryptographic primitive for the BCrypt implementation.

### Standard Library Dependencies
*   **`crypto/pbkdf2`**: Core PBKDF2 derivation logic.
*   **`crypto/sha256`**: Hashing function for PBKDF2.
*   **`crypto/rand`**: Random salt generation.
*   **`crypto/subtle`**: Constant-time comparison functions.
*   **`encoding/base64`**: Encoding hash outputs.
*   **`testing`**: Used for build-tag specific development utilities.

## Error Handling
The module defines and utilizes specific error types for API responses:

*   **`ErrPasswordTooLong`**: Returned when a password exceeds `PasswordMaxLengthBytes` (72 bytes).
*   **`ErrMismatchedHashAndPassword`**: Returned when a comparison fails.
*   **Validation Errors**: Returned by constructors (e.g., `NewPBKDF2`) when parameters are invalid (e.g., negative work factors).


---

## Summary

# Interfaces Documentation: `server/channels/app/password/hashers`
