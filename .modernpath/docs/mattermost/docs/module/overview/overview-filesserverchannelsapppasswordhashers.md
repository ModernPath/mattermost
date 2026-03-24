# Overview: server/channels/app/password/hashers

**Tier:** module
**Angle:** overview
**Target:** `server/channels/app/password/hashers`

---

# Executive Summary: Password Hashers Module

## Executive Summary
The Password Hashers module provides the core infrastructure for securing user credentials within the Channels Core subsystem. It addresses the critical need for secure password storage and verification by implementing industry-standard hashing algorithms, specifically PBKDF2 and BCrypt. The module enables the system to securely validate user logins while simultaneously managing the lifecycle of password security, allowing for seamless migration from older hashing methods to newer, more secure standards without requiring users to reset their passwords.

By enforcing a strict `PasswordHasher` interface and utilizing the PHC (Password Hashing Competition) string format, the module ensures that all password operations adhere to consistent security protocols. This includes constant-time comparisons to prevent timing attacks and strict validation of password parameters. Additionally, the module optimizes the software development lifecycle by distinguishing between production and development environments, ensuring high-security standards are enforced in live systems while providing fast, low-overhead alternatives for automated testing.

## Business Purpose and Goals
*Business purpose not explicitly documented in the codebase.*

The code explicitly enforces the following functional objectives:
*   **Security Compliance:** Enforce security best practices, such as constant-time password comparisons and strict parameter validation (e.g., positive work factors).
*   **Algorithm Migration:** Facilitate the transition between different hashing algorithms (e.g., migrating from BCrypt to PBKDF2) by identifying legacy hashes and routing them to the correct verification logic.
*   **Operational Stability:** Ensure production builds always use the latest, most secure hasher configuration, preventing runtime misconfigurations.

## Key Capabilities and Features
Based on the implemented code, this module provides the following capabilities:

*   **Multi-Algorithm Support:** Implements concrete hashing strategies for both PBKDF2 (with SHA256) and BCrypt, allowing the system to support different security standards.
*   **Hash Verification & Identification:** Automatically inspects stored password strings to determine which algorithm was used (via PHC string parsing) and selects the appropriate logic to verify the password.
*   **Legacy Compatibility:** Maintains support for existing BCrypt hashes that do not comply with the newer PHC format, ensuring backward compatibility.
*   **Configurable Security Parameters:** Allows the configuration of security parameters, such as work factors and key lengths, for the PBKDF2 algorithm.
*   **Development Optimization:** Provides a "Fast Test Hasher" specifically designed to reduce execution time during testing by using minimal work factors, strictly segregated from production builds via build tags.

## Target Audience/Users
*Not explicitly documented in the codebase.*

## Business Domain Context
This module operates within the **Channels Core** subsystem. It belongs to the **Identity and Access Management (IAM)** domain, specifically focusing on **Credential Security**. It handles the technical requirements of protecting user authentication data, ensuring that the system can securely store credentials and verify identity against them.

## High-Level Architecture
The module is structured around a central abstraction that defines the contract for password operations, with specific implementations for different algorithms and a factory mechanism to select the correct one.

```mermaid
classDiagram
    class PasswordHasher {
        <<Interface>>
        +Hash(password) string
        +CompareHashAndPassword(hash, password) error
        +IsPHCValid(phc) bool
    }

    class PBKDF2 {
        +Hash(password) string
        +CompareHashAndPassword(hash, password) error
        -hashWithSalt(password, salt) string
    }

    class BCrypt {
        +Hash(password) string
        +CompareHashAndPassword(hash, password) error
    }

    class HasherSelector {
        +GetHasherFromPHCString(string) PasswordHasher
        +Hash(password) string
        +CompareHashAndPassword(hash, password) error
    }

    class BuildStrategy {
        <<Production>>
        +getLatestHasher() PasswordHasher
    }

    class DevStrategy {
        <<Development>>
        +getLatestHasher() PasswordHasher
        +SetTestHasher(hasher)
        +FastTestHasher() PasswordHasher
    }

    PasswordHasher <|.. PBKDF2
    PasswordHasher <|.. BCrypt
    HasherSelector --> PasswordHasher
    BuildStrategy ..> HasherSelector
    DevStrategy ..> HasherSelector
```

**Component Descriptions:**
*   **PasswordHasher Interface:** The central contract that all hashing algorithms must implement, ensuring consistent behavior across different security methods.
*   **Concrete Implementations (PBKDF2 & BCrypt):** The actual algorithms that perform the cryptographic work. PBKDF2 is PHC-compliant, while BCrypt is treated as a legacy/alternative adapter.
*   **Hasher Selector:** The orchestration logic that parses stored strings to determine which implementation to use. It defaults to BCrypt for unknown formats to preserve backward compatibility.
*   **Build Strategy:** Distinct logic paths for Production (enforcing the latest secure hasher) and Development (allowing overrides for performance).

## Technology Stack Summary
The module is implemented using the following technologies:

*   **Language:** Go (Golang)
*   **Core Cryptography Libraries:**
    *   `crypto/pbkdf2` & `crypto/sha256`: For the PBKDF2 implementation.
    *   `golang.org/x/crypto/bcrypt`: For the BCrypt implementation.
    *   `crypto/subtle`: For constant-time comparison operations.
*   **Standards:**
    *   **PHC Format:** Utilizes the Password Hashing Competition string format for serialization and parameter storage.

## Key Metrics or Scale Information
*Key metrics or scale information were not present in the provided code or configuration data.*


---

## Summary

# Executive Summary: Password Hashers Module
