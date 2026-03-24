# Interfaces: server/config

**Tier:** module
**Angle:** interfaces
**Target:** `server/config`

---

This documentation describes the interfaces, protocols, and integration points for the `server/config` module. This module serves as the central configuration management layer, interfacing with environment variables, filesystem storage, database backends, and client-side consumers.

## 1. External Configuration Protocol (Environment Variables)

The module implements a dynamic override mechanism using the Operating System's environment variables.

*   **Prefix Protocol:** Only environment variables starting with the `MM_` prefix are processed.
*   **Path Mapping:** Nested configuration structures are accessed using underscore delimiters. 
    *   *Example:* `MM_SQLSETTINGS_DATASOURCE` maps to the `SqlSettings.DataSource` field in the internal configuration model.
*   **Supported Data Types:** The interface supports reflection-based parsing for:
    *   Strings
    *   Booleans (parsed via `strconv.ParseBool`; invalid values are ignored)
    *   Integers (parsed via `strconv.ParseInt`; invalid values are ignored)
    *   Slices and Maps (parsed via JSON unmarshaling)
*   **Precedence:** Environment variables take precedence over both file-based settings and custom default values.

## 2. Client Integration Interface

The module provides a specific transformation interface to prepare server-side configuration for web and mobile clients.

### GenerateClientConfig
*   **Purpose:** Translates the complex internal `model.Config` object into a simplified, flat map for client consumption.
*   **Output Format:** `map[string]string` (Key-Value pairs).
*   **Integration Logic:**
    *   **Backwards Compatibility:** Explicitly duplicates settings under legacy keys (e.g., `FeatureFlagExperimentalCrossTeamSearch`).
    *   **Feature Flag Enforcement:** Hardcodes specific experimental flags to `"true"` (e.g., `ExperimentalEnablePostMetadata`, `ExperimentalTimezone`) regardless of server-side settings.
    *   **Licensed Features:** Sets default strings (e.g., `"false"` for compliance features) if licenses are missing.
    *   **Security:** Filters internal-only settings, exposing only a subset of configuration.

## 3. Storage & Persistence Interfaces

The module supports multiple storage backends through a Data Source Name (DSN) abstraction.

### DSN Identification (`utils.go`)
*   **PostgreSQL Interface:** Strings starting with `postgres://` or `postgresql://` are identified as database connection strings.
*   **File Interface:** Other strings are treated as local filesystem paths.

### FileStore Interface (`file.go`)
*   **Protocol:** Local I/O using restrictive permissions (`0600`).
*   **Path Resolution:** Supports absolute paths and relative paths (resolved against standard system directories).
*   **Read-Only Constraint:** If clustering is enabled and `ReadOnlyConfig` is active, the `Set` method returns `ErrReadOnlyConfiguration`.

### Migration Interface (`migrate.go`)
*   **Function:** `Migrate(sourceDSN, destinationDSN string)`
*   **Scope:** Transfers both structured configuration and binary assets (SAML certificates, private keys, plugin signature public keys) between different storage backends.

## 4. Internal Event System (Observer Pattern)

The module provides an internal notification interface for other server components to react to configuration changes.

*   **Emitters:** `emitter` (general config) and `logSrcEmitter` (logging-specific config).
*   **Listener Signature:** Listeners are registered to receive the previous and new configuration objects: `func(old, new *model.Config)`.
*   **Lifecycle:** Supports `AddConfigListener` and `RemoveConfigListener`.

## 5. Security & Auditing Interfaces

### Configuration Diffing (`diff.go`)
*   **Output Format:** `ConfigDiffs` (a slice of `ConfigDiff` structs).
*   **Auditable Interface:** Provides an `Auditable()` method that returns a `map[string]any` suitable for logging or security monitoring.
*   **Sanitization Protocol:** Sensitive fields are automatically masked with placeholder values (asterisks). Affected fields include:
    *   `SqlSettings.DataSource`
    *   `LdapSettings.BindPassword`
    *   `FileSettings.PublicLinkSalt`
    *   `SmtpSettings.Password`
    *   `ElasticsearchSettings.Password`

## 6. Error Handling & Status Codes

The module uses specific error types to communicate state violations:

| Error Constant | Context |
| :--- | :--- |
| `ErrReadOnlyConfiguration` | Returned by `FileStore.Set` when clustering prevents file writes. |
| `ErrReadOnlyStore` | Returned by any store initialized with a read-only flag when a write operation is attempted. |

## 7. External Service Integrations

*   **Database:** Integrates with PostgreSQL for configuration persistence (evidenced in `main_test.go` and `utils.go`).
*   **Giphy:** Integrates with Giphy SDK via `getGiphySdkKey` (includes FIPS compliance checks).
*   **SAML:** Interfaces with external Identity Providers by managing and migrating `.crt` and `.key` files.


---

## Summary

This documentation describes the interfaces, protocols, and integration points for the `server/config` module. This module serves as the central configuration management layer, interfacing with environment variables, filesystem storage, database backends, and client-side consumers.
