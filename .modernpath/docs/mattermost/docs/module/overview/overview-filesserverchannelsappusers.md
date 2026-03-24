# Overview: server/channels/app/users

**Tier:** module
**Angle:** overview
**Target:** `server/channels/app/users`

---

# Module Overview: Users Service (Channels Core)

## Executive Summary

The `server/channels/app/users` module provides the core business logic for user management within the Channels Core subsystem. It acts as the central authority for the entire user lifecycle, handling the creation, retrieval, update, and deactivation of user accounts. The module ensures system integrity and security by enforcing specific business rules, such as automatically granting System Administrator privileges to the first user created in the system and validating email domains against organizational allowlists.

Beyond basic identity management, the module manages critical security features including password complexity validation, Multi-Factor Authentication (MFA) activation and deactivation, and email verification tracking. It also handles the presentation of user identities through profile picture generation—creating default avatars with user initials when custom images are not provided—and profile data sanitization to ensure privacy based on user roles.

## Business Purpose and Goals

The primary purpose of this module is to abstract and enforce all business rules regarding user identity and access within the application. Based on the code analysis, its goals are:

*   **Automated Provisioning:** Ensure the system is never without an administrator by automatically promoting the first registered user to System Admin.
*   **Access Control Enforcement:** Restrict user registration and guest access based on email domain validation rules.
*   **Security Compliance:** Enforce configurable password complexity requirements and support MFA workflows.
*   **Data Privacy:** Control the visibility of sensitive user profile information (e.g., email, full name) based on whether the viewer is an administrator.
*   **Identity Consistency:** Manage user states across the cluster, including caching invalidation and team membership associations.

*Note: Specific high-level business goals or KPIs are not explicitly documented in the codebase comments.*

## Key Capabilities and Features

The module implements the following capabilities evidenced by the code:

### User Lifecycle & Roles
*   **User Creation:** Supports creating regular users and guests with validation for email domains, locales, and passwords.
*   **Automatic Admin Promotion:** The first user created in the system is automatically assigned `SystemAdmin` and `SystemUser` roles. If the first admin is deleted, the next user created is promoted.
*   **Role Conversion:** Allows promoting guests to regular users and demoting regular users to guests.
*   **Batch Deactivation:** Capable of deactivating all guests or specific subsets (e.g., guests created via magic links).

### Authentication & Security
*   **Password Validation:** Enforces rules for minimum/maximum length and character complexity (lowercase, uppercase, numbers, symbols).
*   **Multi-Factor Authentication (MFA):** Generates MFA secrets (including QR codes), activates MFA for users, and deactivates it when required.
*   **Email Verification:** Manages the status of email verification within the user store.

### Profile & Identity Management
*   **Profile Pictures:** Retrieves uploaded images or generates default images dynamically. Default images are colored squares (color determined by user ID hash) containing the user's initial. Bot accounts receive a specific static default icon.
*   **Profile Sanitization:** Filters user profile data returned to the client, hiding sensitive fields (email, auth data) from non-administrators.
*   **Search & Retrieval:** Provides extensive query capabilities including lookup by ID, username, email, remote ID, authentication data, and team membership (including pagination).

### Configuration & Constraints
*   **Domain Validation:** Restricts sign-ups to specific email domains for regular users and separate domains for guests.
*   **Invitation Expiry:** Enforces a 48-hour expiration time for invitation tokens.

## Target Audience / Users

*   **Not explicitly documented in the codebase.**
*   *Inference:* The module serves the broader Channels application, specifically handling requests from API layers or higher-level business logic that require user state manipulation.

## Business Domain Context

This module operates within the **Channels Core** subsystem. It focuses on the **User Management** domain, interacting closely with concepts of Teams, Sessions, and OAuth.

Key domain concepts handled include:
*   **System Users vs. Guests:** Distinct logic applies to each type, particularly regarding role assignments and domain restrictions.
*   **Bot Accounts:** Specific logic handles bot accounts, such as excluding them from "first user" promotion logic and assigning them a static profile image.
*   **Cluster Awareness:** The service is designed to operate in a clustered environment, handling cache invalidation across nodes.

## High-Level Architecture

The module is structured as a **Service Layer** (`UserService`) that orchestrates business logic and delegates persistence to a **Store Layer**.

```mermaid
graph TD
    subgraph "Users Module"
        A[UserService]
        B[Profile Picture Manager]
        C[Password Validator]
        D[Utils / Sanitizers]
    end

    subgraph "Dependencies"
        E[UserStore]
        F[SessionStore]
        G[OAuthStore]
        H[File Backend]
        I[Config & License]
    end

    A --> E
    A --> F
    A --> G
    A --> I
    A --> D
    A --> C
    A --> B
    B --> H
```

*   **UserService:** The central entry point for all operations (Create, Update, Get, MFA).
*   **Store Layer:** The service relies on `UserStore`, `SessionStore`, and `OAuthStore` interfaces for data persistence.
*   **File Backend:** Used for reading and writing profile images.
*   **Cluster Messaging:** Integrated for invalidating user caches across the system.

## Technology Stack Summary

*   **Language:** Go
*   **Core Framework:** `github.com/mattermost/mattermost/server/public/model` (Data models), `github.com/mattermost/mattermost/server/v8/channels/store` (Persistence interfaces).
*   **Image Processing:** `github.com/golang/freetype` (for generating profile images with text).
*   **Error Handling:** `github.com/pkg/errors` (for error wrapping).
*   **Testing:** `github.com/stretchr/testify` (assertions and test helpers).

## Key Metrics and Scale

*   **Total Lines of Code:** 1,205
*   **Files:** 14
*   **Complexity:** High (specifically in `users.go` which handles the majority of business logic).
*   **Invitation Expiry:** 48 hours (172,800,000 milliseconds) - defined in `constants.go`.


---

## Summary

# Module Overview: Users Service (Channels Core)
