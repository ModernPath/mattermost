# Use Cases: server/config

**Tier:** module
**Angle:** use_cases
**Target:** `server/config`

---

This document describes the user workflows and business processes implemented within the `server/config` module. This module serves as the central authority for managing, persisting, and distributing system settings for the platform.

## Overview
The configuration module provides the infrastructure to manage the server's operational state. It supports multiple storage backends (File, SQL, Memory), allows for dynamic overrides via environment variables, and facilitates the secure migration of settings and associated binary assets (like certificates) between different storage types.

## User Roles and Personas
*   **System Administrator/Operator:** Interacts with the system by setting environment variables, modifying configuration files, or triggering migrations between storage backends.
*   **Client Applications (Web/Mobile):** Consume a simplified, flattened version of the configuration to adjust UI behavior and feature availability.
*   **Not explicitly defined in code:** Specific granular user roles (e.g., "Team Admin") are not defined within this module's logic; it operates at the system/platform level.

## Key User Journeys & Workflows

### 1. Runtime Configuration Override
Users can override stored configuration settings using environment variables without modifying the underlying persistence layer.
*   **Workflow:**
    1.  The operator sets environment variables prefixed with `MM_` (e.g., `MM_SERVICESETTINGS_SITEURL`).
    2.  The system calls `GetEnvironment` to retrieve these variables.
    3.  The system uses `applyEnvironmentMap` to recursively map these variables to the internal `model.Config` structure.
    4.  The system identifies which fields are overridden using `generateEnvironmentMap` to ensure the UI can display these settings as "read-only" or "managed by environment."
*   **Business Rule:** Environment variables must be validly formatted (e.g., valid booleans or integers); otherwise, the system ignores the override and retains the stored value (`environment.go`).

### 2. Configuration Migration
When changing storage infrastructure (e.g., moving from local file-based config to a database-backed config), the system automates the transfer of data.
*   **Workflow:**
    1.  The operator initiates a migration by providing a source and destination Data Source Name (DSN).
    2.  The `Migrate` function (`migrate.go`) reads the configuration from the source.
    3.  The system identifies and transfers associated binary files:
        *   SAML Public/Private Certificates and IdP Certificates.
        *   Plugin Signature Public Keys.
        *   Advanced Logging configuration files (if file-based).
    4.  The destination store is updated with the complete configuration and file set.

### 3. Client Configuration Provisioning
The server provides a subset of its configuration to clients to ensure the frontend matches the server's capabilities.
*   **Workflow:**
    1.  A client requests the current configuration.
    2.  The system executes `GenerateClientConfig` (`client.go`).
    3.  The system flattens the complex nested server struct into a simple `map[string]string`.
    4.  **Backwards Compatibility:** The system duplicates certain settings under legacy keys (e.g., `FeatureFlagExperimentalCrossTeamSearch`) to support older client versions.
    5.  **Feature Masking:** Certain features (like Compliance or Mobile File Download) are assigned default strings if specific licenses are not detected.

### 4. Secure Configuration Update
When a user updates settings via a configuration interface, the system ensures data integrity and security.
*   **Workflow:**
    1.  The user submits a configuration patch.
    2.  **Desanitization:** The system uses `desanitize` (`utils.go`) to restore actual sensitive values (like `SMTPPassword` or `DataSource` strings) if the submitted patch contains placeholders (e.g., `FakeSetting`).
    3.  **Validation & Fixing:** The system runs `fixConfig` to:
        *   Strip trailing slashes from `SiteURL`.
        *   Ensure the `LocalFilePath` has a trailing slash.
        *   Correct invalid locales to 'en' via `fixInvalidLocales`.
    4.  **Persistence:** The `FileStore.Set` or SQL equivalent writes the validated config to the backend.
    5.  **Notification:** The `emitter` notifies registered listeners of the change.

## Business Process Flows

### Configuration Change Auditing
The system implements a process for identifying exactly what changed between two configuration states for auditing purposes.
*   **Flow:**
    1.  The system compares a "base" configuration and an "actual" configuration using `Diff` (`diff.go`).
    2.  **Sanitization Rule:** Any difference involving sensitive paths (defined in `configSensitivePaths` such as `LdapSettings.BindPassword` or `SqlSettings.DataSource`) is automatically masked with asterisks.
    3.  The system generates an `Auditable` map suitable for logging or security monitoring.

### Read-Only Enforcement
The system enforces operational constraints based on the deployment environment.
*   **Constraint:** If clustering is enabled and `ReadOnlyConfig` is set to true, the `FileStore.Set` method will return `ErrReadOnlyConfiguration`, preventing any manual or programmatic changes to the `config.json` file.
*   **Constraint:** If a store is explicitly initialized as read-only (e.g., via `NewStoreReadOnly`), any attempts to use `Set`, `SetFile`, or `RemoveFile` result in an `ErrReadOnlyStore` error (`store_test.go`).

## Sequence Diagram: Configuration Update Flow
This diagram shows the process of updating configuration through the platform services.

```mermaid
sequenceDiagram
    participant User as Admin/System
    participant Store as Config Store
    participant Utils as Utils/Validation
    participant Emitter as Change Emitter

    User->>Store: Set(NewConfig)
    Store->>Utils: desanitize(NewConfig, CurrentConfig)
    Note over Utils: Restores passwords from current store
    Utils-->>Store: Desanitized Config
    Store->>Utils: fixConfig(Config)
    Note over Utils: Fixes URLs, Locales, and Paths
    Utils-->>Store: Validated Config
    Store->>Store: persist()
    Note over Store: Writes to File or DB
    Store->>Emitter: notifyListeners(OldConfig, NewConfig)
    Emitter->>User: Update Success
```

## Edge Cases and Error Handling
*   **Absolute Path Protection:** The `RemoveFile` logic in `FileStore` explicitly refuses to delete files if the path is absolute, preventing accidental deletion of system-level files or mounted drives.
*   **Locale Fallback:** If a user configures a `DefaultServerLocale` or `DefaultClientLocale` that is not supported by the system, it automatically reverts to `en` (`utils.go`).
*   **DSN Identification:** The system automatically distinguishes between a database connection string and a local file path by checking for `postgres://` or `postgresql://` prefixes (`utils.go`).
*   **PostgreSQL Isolation:** During testing or system reset, the system handles `42P01` (undefined_table) errors gracefully when attempting to truncate configuration tables that do not yet exist (`main_test.go`).


---

## Summary

This document describes the user workflows and business processes implemented within the `server/config` module. This module serves as the central authority for managing, persisting, and distributing system settings for the platform.
