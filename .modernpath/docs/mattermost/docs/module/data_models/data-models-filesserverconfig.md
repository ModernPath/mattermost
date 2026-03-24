# Data Models: server/config

**Tier:** module
**Angle:** data_models
**Target:** `server/config`

---

# Data Models Documentation: server/config

This document details the data structures, persistence mechanisms, and transformation logic within the `server/config` module, based on the provided code analysis.

## Overview
The configuration module manages the server's central system settings. It provides a multi-backend persistence layer (File, SQL, Memory), handles dynamic overrides via environment variables, and manages the transformation of internal server configurations into client-consumable formats.

## Core Data Structures

### Configuration Entities
While the full definition of `model.Config` is external to this module, the following structures are explicitly defined or managed within it:

#### `ConfigDiff` (Struct)
Represents a specific difference between two configuration states.
- **Fields**:
  - `Path`: String representing the nested path to the setting.
  - `Base`: The original value.
  - `Actual`: The new/current value.

#### `ConfigDiffs` (Type)
A slice of `ConfigDiff` objects, used for auditing and logging configuration changes.

#### `configSensitivePaths` (Map)
A hardcoded map defining configuration paths that contain sensitive information (e.g., passwords, secret keys). These are used to mask data during diffing and logging.
- **Identified Sensitive Paths**:
  - `LdapSettings.BindPassword`
  - `SqlSettings.DataSource`
  - `FileSettings.PublicLinkSalt`
  - `FileSettings.AmazonS3SecretAccessKey`
  - `EmailSettings.SMTPPassword`
  - `ServiceSettings.GfycatApiSecret` (Legacy)

### Storage Models

#### `FileStore` (Struct)
A persistence implementation backed by the local filesystem.
- **Attributes**: Handles path resolution for `config.json` and auxiliary files.
- **Constraints**: 
  - Writes files with `0600` permissions.
  - Prevents deletion of auxiliary files if they use absolute paths.

#### `MemoryStore` (Struct)
An in-memory implementation of the configuration store used for testing or volatile environments. It manages configuration and file data in RAM without disk I/O.

## Database Schema & Persistence
The module supports SQL-based persistence, specifically optimized for PostgreSQL.

### Tables
Based on test infrastructure (`main_test.go`), the following tables are utilized for configuration storage:
- **`Configurations`**: Stores the primary configuration data.
- **`ConfigurationFiles`**: Stores binary assets associated with the configuration (e.g., certificates, keys).

### Data Migration
The system supports bidirectional migration between storage backends (e.g., File to Database and vice versa).
- **Migrated Assets**:
  - SAML IdP Certificate
  - SAML Public Certificate
  - SAML Private Key
  - Advanced Logging Configuration (if file-based)
  - Plugin Signature Public Keys

## Data Transformation & Overrides

### Environment Variable Mapping
The module implements a recursive descent parser using reflection to apply environment variables to the configuration struct.
- **Prefix**: `MM_`
- **Mapping Logic**: Underscores in environment variables map to nested struct fields (e.g., `MM_SQLSETTINGS_DATASOURCE` maps to `SqlSettings.DataSource`).
- **Supported Types**: Strings, Booleans, Integers, Slices, and Maps.

### Client Configuration Model
The `GenerateClientConfig` function transforms the internal `model.Config` into a flattened `map[string]string` for web and mobile clients.
- **Logic**:
  - Converts all types (int, bool) to strings.
  - Applies hardcoded defaults for licensed features (e.g., `Compliance` defaults to `"false"`).
  - Enforces experimental flags (e.g., `ExperimentalEnablePostMetadata` is hardcoded to `"true"`).
  - Maintains backwards compatibility by duplicating settings under legacy keys (e.g., `FeatureFlagExperimentalCrossTeamSearch`).

## Relationships
The following diagram illustrates the relationship between the configuration store and its data sources.

```mermaid
erDiagram
    STORE ||--o{ CONFIG_OBJECT : manages
    STORE ||--o{ AUXILIARY_FILES : persists
    
    FILE_STORE ||--|| FILESYSTEM : reads_writes
    SQL_STORE ||--|| DATABASE_TABLES : queries
    MEMORY_STORE ||--|| RAM : holds

    DATABASE_TABLES {
        string Configurations
        blob ConfigurationFiles
    }

    CONFIG_OBJECT {
        struct ServiceSettings
        struct SqlSettings
        struct LdapSettings
        struct FileSettings
    }
```

## Data Validation & Constraints

### Field Validations
- **SiteURL**: Must not have a trailing slash.
- **FileStore Directory**: Must have a trailing slash if specified.
- **Locales**:
  - `DefaultServerLocale` and `DefaultClientLocale` default to `"en"` if invalid.
  - `AvailableLocales` must explicitly include the `DefaultClientLocale`.
- **DSN Identification**: Connection strings starting with `postgres://` or `postgresql://` are identified as database data sources.

### Persistence Constraints
- **Read-Only Mode**: If clustering is enabled and `ReadOnlyConfig` is true, the `FileStore` prohibits updates via `Set`.
- **Sanitization**: During diffing, sensitive fields are replaced with a `FakeSetting` (asterisks) to prevent credential leakage in logs.

## Caching Strategies
The configuration stores (File and Memory) maintain the configuration object in memory. The `Get` method returns the same instance until a `Set` operation occurs or environment variables are re-applied, ensuring high-performance access to settings without constant I/O.


---

## Summary

# Data Models Documentation: server/config
