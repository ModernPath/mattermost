# Interfaces: server/einterfaces/mocks

**Tier:** module
**Angle:** interfaces
**Target:** `server/einterfaces/mocks`

---

This documentation describes the mock implementations of core enterprise interfaces within the `server/einterfaces/mocks` module. These mocks are auto-generated using the `mockery` tool and leverage the `testify/mock` framework to simulate platform services, external integrations, and inter-component protocols during testing.

## Overview
The `einterfaces/mocks` module provides a suite of test doubles that simulate the behavior of Mattermost Enterprise features and platform services. These mocks allow for the verification of integration points such as authentication providers (LDAP, SAML, OAuth), cloud service interactions, inter-node cluster communication, and policy enforcement without requiring live external systems.

## Key Integration Points & Simulated APIs

### 1. Authentication & Identity Providers
The module simulates interactions with various identity providers and multi-factor authentication systems.

*   **LdapInterface (`LdapInterface.go`)**: Mocks directory service operations.
    *   **Methods**: `DoLogin`, `GetUser`, `GetAllGroupsPage`, `StartSynchronizeJob`, `MigrateIDAttribute`.
    *   **Data Handled**: `model.User`, `model.Group`, `model.Job`.
*   **SamlInterface (`SamlInterface.go`)**: Mocks SAML 2.0 service provider flows.
    *   **Methods**: `BuildRequest`, `DoLogin`, `GetMetadata`, `ConfigureSP`.
    *   **Protocols**: Simulates SAML XML exchange and relay state handling.
*   **OAuthProvider (`OAuthProvider.go`)**: Mocks Single Sign-On (SSO) flows.
    *   **Methods**: `GetSSOSettings`, `GetUserFromIdToken`, `GetUserFromJSON`, `IsSameUser`.
*   **MfaInterface (`MfaInterface.go`)**: Mocks multi-factor authentication lifecycles.
    *   **Methods**: `GenerateSecret` (returns QR code bytes), `Activate`, `Deactivate`, `ValidateToken`.

### 2. Cloud & External Service Integration
Mocks for the Mattermost Cloud (CWS) backend and mobile management services.

*   **CloudInterface (`CloudInterface.go`)**: Simulates the Cloud platform API.
    *   **Operations**: Subscription management (`ChangeSubscription`), Billing (`GetInvoicesForSubscription`, `GetInvoicePDF`), and Infrastructure (`ApplyIPFilters`, `GetInstallation`).
    *   **Health Checks**: `CheckCWSConnection`.
*   **IntuneInterface (`IntuneInterface.go`)**: Mocks Microsoft Intune mobile device management.
    *   **Methods**: `Login` (via access token), `IsConfigured`.
*   **PushProxyInterface (`PushProxyInterface.go`)**: Mocks push notification proxy interactions.
    *   **Methods**: `GenerateAuthToken`, `GetAuthToken`, `DeleteAuthToken`.

### 3. Inter-Node Cluster Communication
The **ClusterInterface (`ClusterInterface.go`)** simulates the protocol for high-availability environments.

*   **Messaging**: `SendClusterMessage`, `SendClusterMessageToNode`, `NotifyMsg`.
*   **State Sync**: `ConfigChanged`, `GetPluginStatuses`.
*   **Health & Discovery**: `IsLeader`, `HealthScore`, `GetClusterInfos`.
*   **Real-time**: `WebConnCountForUser`, `GetWSQueues`.

### 4. Policy & Access Control
Simulates the Policy Decision Point (PDP) and Policy Administration Point (PAP) for enterprise access control.

*   **AccessControlServiceInterface (`AccessControlServiceInterface.go`)**:
    *   **Methods**: `AccessEvaluation` (returns `model.AccessDecision`), `CheckExpression` (CEL validation), `QueryUsersForExpression`.
*   **PolicyAdministrationPointInterface (`PolicyAdministrationPointInterface.go`)**:
    *   **Methods**: `GetPolicy`, `SavePolicy`, `DeletePolicy`, `ExpressionToVisualAST`.

### 5. Telemetry & Metrics
The **MetricsInterface (`MetricsInterface.go`)** mocks the collection of system performance data.

*   **Counters**: `IncrementHTTPRequest`, `IncrementHTTPError`, `IncrementLogin`, `AddMemCacheHitCounter`.
*   **State Tracking**: `DecrementHTTPWebSockets`, `DecrementJobActive`.
*   **Integration**: Provides a mock `logr.MetricsCollector` via `GetLoggerMetricsCollector`.

## Background Job & Worker Interfaces
Several mocks facilitate testing the job scheduling system by simulating the creation of schedulers and workers:

| Interface Mock | Purpose |
| :--- | :--- |
| `DataRetentionJobInterface` | Scheduling data deletion tasks. |
| `ElasticsearchIndexerInterface` | Creating workers for search indexing. |
| `LdapSyncInterface` | Managing directory synchronization jobs. |
| `MessageExportJobInterface` | Handling compliance export tasks. |
| `CloudJobInterface` | Managing cloud-specific background tasks. |

## Protocols and Data Formats

### Error Handling
All mocked interfaces return standard Mattermost error structures:
*   `*model.AppError`: Used for business logic and API failures.
*   Standard Go `error`: Used for lifecycle and internal system failures.

### Request Context
Many methods (e.g., in `LdapInterface`, `CloudInterface`, and `AccessControlServiceInterface`) accept a `request.CTX` or `context.Context` object to simulate request tracing and cancellation across the platform.

### Data Models
The mocks explicitly utilize and return types defined in `github.com/mattermost/mattermost/server/public/model`, including:
*   **Identity**: `User`, `Group`, `SamlAuthRequest`.
*   **Infrastructure**: `Job`, `ClusterInfo`, `Subscription`, `Invoice`.
*   **Security**: `AccessControlPolicy`, `AllowedIPRanges`, `RetentionPolicy`.

## Usage Pattern
Mocks are instantiated using constructor functions that register cleanup hooks with the Go testing package:

```go
// Example pattern visible in the code
mockProvider := NewOAuthProvider(t)
mockProvider.On("GetSSOSettings", "service_name").Return(&model.SSOSettings{}, nil)
```

The module uses the `Called` mechanism from `testify/mock` to verify that inter-component calls occur with the expected parameters and frequency.


---

## Summary

This documentation describes the mock implementations of core enterprise interfaces within the `server/einterfaces/mocks` module. These mocks are auto-generated using the `mockery` tool and leverage the `testify/mock` framework to simulate platform services, external integrations, and inter-component protocols during testing.
