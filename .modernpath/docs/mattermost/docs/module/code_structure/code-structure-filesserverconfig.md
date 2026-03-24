# Code Structure: server/config

**Tier:** module
**Angle:** code_structure
**Target:** `server/config`

---

# Code Structure Documentation: `server/config`

## Overview
The `server/config` module is a core component of the Platform Services subsystem responsible for the lifecycle management, persistence, and transformation of application configuration. It provides mechanisms for storing configuration data (via file system or database), applying runtime overrides (environment variables), generating client-specific configuration views, and auditing configuration changes.

The module is implemented in Go, comprising 16 files with a total of 4,731 lines of code.

## Directory Structure and File Organization

The module is organized into configuration logic, persistence layers, and comprehensive test suites.

### Core Logic & Transformation
*   **`environment.go`**: Handles parsing and application of environment variables (prefixed with `MM_`) to the configuration structure using reflection. It supports deep overrides for nested fields.
*   **`client.go`**: Transforms the internal server configuration model into a flattened, string-key map suitable for consumption by web and mobile clients. It handles defaults, license-based feature flags, and backward compatibility.
*   **`diff.go`**: Implements logic to compare two configuration objects. It generates a list of differences (`ConfigDiffs`) and includes sanitization logic to mask sensitive fields (e.g., passwords, secrets) in the output.
*   **`utils.go`**: Provides utility functions for configuration manipulation, including merging configurations, desanitizing sensitive fields, fixing invalid settings (e.g., trailing slashes, locales), and checking data source types.

### Persistence & Migration
*   **`file.go`**: Defines the `FileStore` struct, which implements file-based persistence for configuration. It handles file I/O, path resolution (absolute and relative), and enforces read-only constraints.
*   **`migrate.go`**: Orchestrates the migration of configuration settings and associated binary assets (e.g., SAML certificates, logging configs) between different storage backends (e.g., database to file).

### Test Infrastructure
*   **`main_test.go`**: Test harness managing database setup and teardown. It handles table truncation for test isolation.
*   **`common_test.go`**: Contains shared test fixtures (e.g., `emptyConfig`, `minimalConfig`) and unit tests for core logic like merging and environment overrides.
*   **`file_test.go`**: Comprehensive tests for `FileStore`, including initialization, persistence, and environment variable precedence.
*   **`store_test.go`**: Integration tests for store creation (`NewStoreFromDSN`) and read-only enforcement.
*   **`migrate_test.go`**: Integration tests validating the migration of configuration and file data between stores.
*   **`utils_test.go`**: Unit tests for utility functions (desanitization, locale fixing, DSN checking).
*   **`diff_test.go`**: Benchmarks and unit tests for configuration diffing and sanitization.
*   **`memory_test.go`**: Unit tests for the `MemoryStore` implementation (in-memory storage).
*   **`emitter_test.go`**: Tests for configuration change emitters (Observer pattern).

### Documentation
*   **`README.md`**: Documentation pointing to external references for the `config.json` schema.

## Key Components and Responsibilities

### Structs and Types

*   **`FileStore`** (`file.go`)
    *   **Responsibility**: Concrete implementation of configuration storage backed by the local filesystem.
    *   **Key Behaviors**: Resolves file paths, writes configuration with restrictive permissions (0600), and prevents modification if clustering is enabled with read-only config.

*   **`ConfigDiff`** (`diff.go`)
    *   **Responsibility**: Represents a single difference between two configuration states.
    *   **Fields**: Path, base value, and actual value.

*   **`ConfigDiffs`** (`diff.go`)
    *   **Responsibility**: A collection of `ConfigDiff` objects.
    *   **Behaviors**: Supports conversion to auditable maps and sanitization of sensitive fields.

*   **`cleanUpFn`** (`migrate_test.go`)
    *   **Responsibility**: A function type (`func(store *Store)`) used for cleanup operations in migration tests.

### Key Functions

#### Configuration Loading & Saving
*   **`NewFileStore`** (`file.go`): Constructor for `FileStore`. Resolves paths and creates the config file if missing.
*   **`FileStore.Set`** (`file.go`): Persists configuration to disk, enforcing read-only checks.
*   **`FileStore.Load`** (`file.go`): Reads raw configuration bytes from disk.
*   **`FileStore.GetFile` / `SetFile` / `RemoveFile`** (`file.go`): Manages auxiliary configuration files (e.g., certificates).

#### Environment & Overrides
*   **`GetEnvironment`** (`environment.go`): Retrieves OS environment variables starting with `MM_`.
*   **`applyEnvKey`** (`environment.go`): Recursively applies a single environment variable to a configuration struct using reflection.
*   **`applyEnvironmentMap`** (`environment.go`): Clones a config and applies environment overrides.
*   **`removeEnvOverrides`** (`environment.go`): Reverts specific environment overrides to stored values.

#### Transformation & Utilities
*   **`GenerateClientConfig`** (`client.go`): Serializes server config to a `map[string]string` for clients, applying defaults and legacy key mappings.
*   **`Merge`** (`utils.go`): Merges two configuration objects (patch overwriting base).
*   **`desanitize`** (`utils.go`): Restores actual sensitive values from a source config into a target config containing placeholders.
*   **`fixConfig`** (`utils.go`): Patches invalid data (e.g., removing trailing slashes from URLs).
*   **`IsDatabaseDSN`** (`utils.go`): Checks if a string is a PostgreSQL connection string.

#### Comparison & Migration
*   **`Diff`** (`diff.go`): Entry point to compare two `model.Config` pointers and return `ConfigDiffs`.
*   **`Sanitize`** (`diff.go`): Masks sensitive fields in `ConfigDiffs`.
*   **`Migrate`** (`migrate.go`): Transfers configuration and files from a source store to a destination store.

## Dependencies

### Internal Dependencies
*   **`github.com/mattermost/mattermost/server/public/model`**: Heavily relied upon across the module for the `Config` struct and related data models.
*   **`github.com/mattermost/mattermost/server/public/shared/mlog`**: Used for logging operations (e.g., in `file.go`).
*   **`github.com/mattermost/mattermost/server/public/shared/i18n`**: Used in `utils.go` for locale validation.
*   **`github.com/mattermost/mattermost/server/v8/channels/utils`**: Used in `utils.go` and tests.
*   **`github.com/mattermost/mattermost/server/v8/channels/utils/fileutils`**: Used in `file.go` for file path resolution.
*   **`github.com/mattermost/mattermost/server/v8/fips`**: Used in `client.go` for compliance checks (e.g., Giphy SDK key).
*   **`github.com/mattermost/mattermost/server/v8/channels/testlib`**: Used in `main_test.go` for test infrastructure (`MainHelper`).

### External Dependencies
*   **`github.com/stretchr/testify`**: Used extensively in test files for assertions (`assert`) and requirements (`require`).
*   **`github.com/pkg/errors`**: Used for error wrapping and context (e.g., in `file.go`, `migrate.go`).
*   **`github.com/lib/pq`**: Used in `main_test.go` to handle PostgreSQL-specific error codes during table truncation.

### Runtime Dependencies (Standard Library)
*   `os`, `io`, `path/filepath`: File system operations.
*   `encoding/json`, `fmt`: Serialization and formatting.
*   `reflect`: Used in `environment.go` and `diff.go` for deep inspection and modification of structs.
*   `strconv`, `strings`: String manipulation and parsing.

## Code Patterns and Architectural Decisions

### Reflection-Based Configuration
The module utilizes reflection heavily in `environment.go` to dynamically map environment variable strings (e.g., `MM_SQLSETTINGS_DATASOURCE`) to nested struct fields without hardcoding every path.

### Store Pattern
The `FileStore` struct (`file.go`) encapsulates file I/O operations, abstracting the persistence layer. While the interface definition is not explicitly in the provided file list, `store_test.go` and `migrate.go` reference a generic `Store` concept and a `NewStoreFromDSN` factory function, indicating an abstraction over different storage backends (File, Database, Memory).

### Sanitization for Security
A distinct pattern exists in `diff.go` and `utils.go` to handle sensitive data. The `configSensitivePaths` map defines which fields must be masked, and the `desanitize` utility ensures that sensitive values are restored only when necessary from a trusted source.

### Immutability and Cloning
Functions like `applyEnvironmentMap` explicitly clone the input configuration before applying changes, ensuring that the original configuration object remains unmodified by side effects.

### Test Fixtures
`common_test.go` defines a suite of global fixture variables (`emptyConfig`, `minimalConfig`, `invalidConfig`, etc.) to provide consistent baseline states for unit tests across the module.

## Dependency Graph

```mermaid
graph TD
    subgraph "Core Logic"
        Env[environment.go]
        Client[client.go]
        Diff[diff.go]
        Utils[utils.go]
    end

    subgraph "Persistence"
        FileStore[file.go]
        Migrate[migrate.go]
    end

    subgraph "Internal Models"
        Model[github.com/mattermost/mattermost/server/public/model]
        I18n[github.com/mattermost/mattermost/server/public/shared/i18n]
        MLog[github.com/mattermost/mattermost/server/public/shared/mlog]
        FileUtils[github.com/mattermost/mattermost/server/v8/channels/utils/fileutils]
    end

    subgraph "External Libs"
        PkgErrors[github.com/pkg/errors]
        Testify[github.com/stretchr/testify]
        LibPQ[github.com/lib/pq]
    end

    %% Dependencies
    Env --> Model
    Client --> Model
    Client --> Fips[github.com/mattermost/mattermost/server/v8/fips]
    Diff --> Model
    Utils --> Model
    Utils --> I18n
    Utils --> MLog

    FileStore --> Model
    FileStore --> MLog
    FileStore --> FileUtils
    FileStore --> PkgErrors

    Migrate --> PkgErrors
    Migrate --> ConfigPkg[config.NewStoreFromDSN]

    %% Test Dependencies
    TestFiles[file_test.go, store_test.go, etc.] --> Model
    TestFiles --> Testify
    TestFiles --> PkgErrors
    MainTest[main_test.go] --> LibPQ
    MainTest --> TestLib[github.com/mattermost/mattermost/server/v8/channels/testlib]
```

## Entry Points
*   **`NewFileStore`** (`file.go`): Primary entry point for creating a file-based configuration store.
*   **`NewStoreFromDSN`** (Referenced in `store_test.go`, `migrate.go`): Factory function for creating stores from Data Source Names (supports database and file DSNs).
*   **`GenerateClientConfig`** (`client.go`): Entry point for serializing configuration for client consumption.
*   **`TestMain`** (`main_test.go`): Entry point for the test suite lifecycle.


---

## Summary

# Code Structure Documentation: `server/config`
