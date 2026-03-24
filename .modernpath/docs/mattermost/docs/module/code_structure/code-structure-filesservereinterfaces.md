# Code Structure: server/einterfaces

**Tier:** module
**Angle:** code_structure
**Target:** `server/einterfaces`

---

# Code Structure Documentation: `server/einterfaces`

## Overview
The `server/einterfaces` module serves as the central abstraction layer for Mattermost Enterprise features. It consists of a collection of Go interface definitions that decouple the core server logic from specific enterprise-grade implementations. By defining these contracts, the system allows for pluggable components in areas such as authentication (LDAP/SAML), compliance, clustering, and cloud integrations.

The module is characterized by a high degree of **Dependency Inversion** and **Interface Segregation**, ensuring that the core application interacts with advanced features through stable, versioned interfaces without requiring direct knowledge of the underlying enterprise logic.

## Directory & File Organization

The module is organized into single-purpose files, each defining one or more interfaces related to a specific enterprise subsystem:

### Authentication & Identity Management
- **`ldap.go`**: Defines `LdapInterface` (auth, sync, group management) and `LdapDiagnosticInterface` (connectivity testing).
- **`saml.go`**: Defines `SamlInterface` for SAML 2.0 Service Provider operations.
- **`oauthproviders.go`**: Establishes a `OAuthProvider` interface and a global registry for dynamic OAuth provider integration.
- **`intune.go`**: Defines `IntuneInterface` for Microsoft Intune MAM authentication.
- **`account_migration.go`**: Defines `AccountMigrationInterface` for transitioning users between auth providers (e.g., SAML to LDAP).

### Governance & Compliance
- **`compliance.go`**: Defines `ComplianceInterface` for running and scheduling compliance jobs.
- **`data_retention.go`**: Defines `DataRetentionInterface` for managing granular message and file retention policies.
- **`message_export.go`**: Defines `MessageExportInterface` for initiating data export jobs for auditing.

### Authorization (Access Control)
- **`pap.go`**: Defines `PolicyAdministrationPointInterface` for managing CEL-based policies.
- **`pdp.go`**: Defines `PolicyDecisionPointInterface` for evaluating access requests.
- **`access_control.go`**: A composite interface `AccessControlServiceInterface` that embeds both PAP and PDP interfaces.

### Infrastructure & Observability
- **`cluster.go`**: Defines `ClusterInterface` for inter-node communication, leader election, and health monitoring.
- **`metrics.go`**: Defines `MetricsInterface`, a comprehensive facade for tracking HTTP, DB, cache, and plugin performance.
- **`ip_filtering.go`**: Defines `IPFilteringInterface` for enforcing network-level access lists.
- **`push_proxy.go`**: Defines `PushProxyInterface` for managing push notification proxy authentication tokens.

### Specialized Services
- **`cloud.go`**: Defines `CloudInterface` for Mattermost Cloud-specific operations (billing, subscriptions, limits).
- **`autotranslation.go`**: Defines `AutoTranslationInterface` for asynchronous content translation.
- **`license.go`**: Defines `LicenseInterface` for license lifecycle and trial management.
- **`notification.go`**: Defines `NotificationInterface` for push notification message construction.

## Architectural Patterns

### 1. Dependency Inversion
The module acts as the "Inversion Point." Core server components depend on these interfaces, while the actual implementations (often located in separate enterprise-only directories) satisfy these contracts.

### 2. Composite Interface Pattern
Visible in `access_control.go`, where the `AccessControlServiceInterface` aggregates multiple specialized interfaces into a single service contract:
```go
type AccessControlServiceInterface interface {
    PolicyAdministrationPointInterface
    PolicyDecisionPointInterface
}
```

### 3. Registry Pattern
In `oauthproviders.go`, a global registry is used to manage implementations dynamically:
- `oauthProviders`: A global `map[string]OAuthProvider`.
- `RegisterOAuthProvider(name string, provider OAuthProvider)`: Adds a provider to the registry.
- `GetOAuthProvider(name string)`: Retrieves a provider from the registry.

### 4. Context Propagation
Most interface methods (e.g., in `LdapInterface`, `SamlInterface`, `ClusterInterface`) accept a `request.CTX` or `context.Context` parameter, ensuring that request-scoped metadata and tracing information are passed through to the enterprise implementations.

## Dependency Graph

```mermaid
graph TD
    subgraph "einterfaces Module"
        AC[AccessControlServiceInterface] --> PAP[PolicyAdministrationPointInterface]
        AC --> PDP[PolicyDecisionPointInterface]
        LDAP[LdapInterface]
        SAML[SamlInterface]
        CL[ClusterInterface]
        MET[MetricsInterface]
    end

    subgraph "Internal Dependencies"
        MOD[github.com/mattermost/.../server/public/model]
        REQ[github.com/mattermost/.../server/public/shared/request]
        MLOG[github.com/mattermost/.../server/public/shared/mlog]
    end

    subgraph "External Dependencies"
        GOSAML[github.com/mattermost/gosaml2]
        SQL[database/sql]
    end

    %% Relationships
    einterfaces --> MOD
    einterfaces --> REQ
    MET --> MLOG
    MET --> SQL
    SAML --> GOSAML
```

## Key Components & Responsibilities

| Interface | Responsibility | Key Methods |
| :--- | :--- | :--- |
| `MetricsInterface` | System-wide observability | `IncrementHTTPRequest`, `ObserveStoreMethodDuration`, `RegisterDBCollector` |
| `ClusterInterface` | High Availability management | `SendClusterMessage`, `IsLeader`, `HealthScore` |
| `LdapInterface` | Directory integration | `DoLogin`, `GetUser`, `StartSynchronizeJob` |
| `CloudInterface` | SaaS service management | `GetCloudProduct`, `GetSubscription`, `CreateAuditLoggingCert` |
| `AutoTranslationInterface` | Content localization | `Translate`, `DetectRemote`, `MakeWorker` |

## Tooling & Code Generation
The module includes a `.mockery.yaml` configuration file for the **Mockery** tool. This automates the generation of mock implementations for all interfaces within the package, facilitating unit testing in the core server without requiring actual enterprise logic.

- **Configured Output**: Mocks are generated recursively into the `mocks/` subdirectory.
- **Naming Convention**: Mocks are prefixed or named according to the interface they represent.
- **Exclusions**: The `mocks` directory itself is excluded from the generation process to prevent recursion.

## Error Handling Patterns
The interfaces predominantly use a standardized error handling pattern:
- **`*model.AppError`**: Used for business logic failures that need to be communicated back to the client or handled by the application layer.
- **Standard `error`**: Used for infrastructure-level failures (e.g., `Close()`, `Start()`, or low-level network issues).
- **Fire-and-Forget**: Some observability methods in `MetricsInterface` do not return errors, assuming internal handling within the metrics provider.


---

## Summary

# Code Structure Documentation: `server/einterfaces`
