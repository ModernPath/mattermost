# Interfaces: server/einterfaces

**Tier:** module
**Angle:** interfaces
**Target:** `server/einterfaces`

---

This documentation describes the interface layer for enterprise-level features within the Mattermost server. The `server/einterfaces` module defines the contracts for authentication, authorization, clustering, compliance, and cloud integrations.

## Overview

The `einterfaces` module serves as a set of abstraction points (Dependency Inversion) that allow the core system to interact with enterprise-specific functionality. These interfaces define how the system communicates with external identity providers, cloud services, and other nodes in a cluster.

## Authentication & Identity Protocols

The module defines several interfaces for integrating with external identity management systems and migrating accounts between them.

### SAML 2.0 (`SamlInterface`)
Provides the protocol-level integration for SAML 2.0 Single Sign-On.
*   **Integration Points:**
    *   **Service Provider (SP) Configuration:** Methods for building authentication requests and generating metadata for Identity Providers (IdP).
    *   **Assertion Processing:** `DoLogin` processes SAML assertions to authenticate users.
    *   **Attribute Mapping:** Validates provider attributes against user data.
*   **External Dependencies:** `github.com/mattermost/gosaml2`.

### LDAP/AD (`LdapInterface` & `LdapDiagnosticInterface`)
Handles communication with directory services for authentication and synchronization.
*   **Operations:**
    *   **Authentication:** `DoLogin` authenticates users via LDAP ID and password.
    *   **Synchronization:** `StartSynchronizeJob` manages background user and group sync.
    *   **Diagnostics:** `RunTestConnection` and `RunTestDiagnostics` validate connectivity and configuration.
*   **Data Exchange:** Retrieves user attributes and group memberships (UID-based).

### Microsoft Intune MAM (`IntuneInterface`)
Enables Mobile Application Management (MAM) via Microsoft Entra ID.
*   **Protocols:** Uses Microsoft Authentication Library (MSAL) tokens.
*   **Validation Rules:**
    *   Tokens must be validated against Microsoft's JWKS endpoint with key rollover support.
    *   Audience claims are validated against tenant-specific `IntuneScope` for isolation.
*   **Integration:** Maps MSAL tokens to existing `office365` or `saml` users.

### OAuth Provider Registry (`OAuthProvider`)
A registry-based architecture for dynamic OAuth integration.
*   **Registry:** Maintains a global map (`oauthProviders`) of implementations.
*   **Methods:** `RegisterOAuthProvider` and `GetOAuthProvider` allow the system to retrieve handlers for specific providers (e.g., Google, GitHub) at runtime.

### Account Migration (`AccountMigrationInterface`)
Facilitates moving users between authentication backends.
*   **Supported Paths:** Migration to LDAP (via field matching) and SAML (via user mapping).
*   **Features:** Supports "dry-run" modes to test migration logic without database side effects.

## Authorization & Policy Management

The system implements a Policy Decision/Administration Point (PDP/PAP) architecture for complex access control.

### Access Control Service (`AccessControlServiceInterface`)
A composite interface combining:
*   **Policy Administration Point (PAP):** Manages the lifecycle of access control policies.
    *   **CEL Engine:** Uses Common Expression Language (CEL) for policy rules.
    *   **Validation:** `CheckExpression` validates CEL syntax; `ExpressionToVisualAST` converts expressions for UI representation.
*   **Policy Decision Point (PDP):**
    *   **Access Evaluation:** `AccessEvaluation` determines if a subject can perform an action on a resource based on the OpenID Auth API specification.

## Cloud & Subscription Integration

The `CloudInterface` defines the integration point with Mattermost Cloud Web Services (CWS).

*   **Billing & Products:** Methods to retrieve products (`GetCloudProducts`), subscriptions (`GetSubscription`), and invoices (`GetInvoicesForSubscription`).
*   **Customer Management:** `UpdateCloudCustomerAddress` and `UpdateCloudCustomer`.
*   **Security:**
    *   **IP Filtering:** `ApplyIPFilters` and `GetIPFilters` for network-level access control.
    *   **Audit Logging:** `CreateAuditLoggingCert` and `RemoveAuditLoggingCert` for managing secure log transmission.
*   **Communication:** Interacts with CWS via HTTP; includes `CheckCWSConnection` for health monitoring.

## Cluster Communication & Protocols

The `ClusterInterface` manages the inter-node communication layer for high-availability deployments.

*   **Inter-Node Messaging:**
    *   `SendClusterMessage`: Broadcasts messages to all nodes.
    *   `SendClusterMessageToNode`: Unicast messaging to a specific node ID.
    *   `RegisterClusterMessageHandler`: Registers callbacks for specific cluster events.
*   **State & Health:**
    *   `IsLeader`: Identifies the cluster leader node.
    *   `HealthScore`: Returns a node health metric (lower is better).
*   **Diagnostics:** `QueryLogs` retrieves logs across the cluster; `GenerateSupportPacket` aggregates diagnostic data from all nodes.

## Observability & Metrics

The `MetricsInterface` defines a comprehensive telemetry system for tracking operational data.

*   **HTTP/API Metrics:** `IncrementHTTPRequest`, `IncrementHTTPError`, and `ObserveAPIEndpointDuration`.
*   **WebSocket Metrics:** Tracks event counts, broadcast buffer sizes, and connection counts (`IncrementHTTPWebSockets`).
*   **Performance Tracking:**
    *   **Client-Side:** Tracks "Time to First Byte," "First Contentful Paint," and "Long Tasks."
    *   **Plugin Performance:** `ObservePluginHookDuration` and `ObservePluginAPIDuration`.
*   **Resource Usage:** Monitors Redis duration, Database replica lag, and Desktop CPU/Memory usage.

## Specialized Integration Points

### Push Notification Proxy (`PushProxyInterface`)
Manages authentication for the push notification proxy service.
*   **Token Management:** `GetAuthToken`, `GenerateAuthToken`, and `DeleteAuthToken`.
*   **Jobs:** Factory methods (`MakeWorker`, `MakeScheduler`) for background token refresh tasks.

### Auto-Translation (`AutoTranslationInterface`)
Abstracts third-party translation services.
*   **Content Processing:** `Translate` and `DetectRemote` (language detection).
*   **Efficiency:** `GetBatch` fetches multiple translations in a single call to optimize rendering.

### Compliance & Data Retention
*   **Compliance (`ComplianceInterface`):** Triggers `StartComplianceDailyJob` and runs specific compliance exports.
*   **Data Retention (`DataRetentionInterface`):** Manages CRUD operations for retention policies and their associations with teams and channels.
*   **Message Export (`MessageExportInterface`):** Initiates `StartSynchronizeJob` for exporting message data starting from a specific timestamp.

## Error Handling

Interfaces in this module predominantly use the `*model.AppError` type for structured error reporting. This allows the system to communicate specific failure reasons (e.g., licensing issues, validation errors, or connection timeouts) across the interface boundary. Methods related to background processes or service lifecycles (e.g., `Start`, `Close`) typically return standard Go `error` types.


---

## Summary

This documentation describes the interface layer for enterprise-level features within the Mattermost server. The `server/einterfaces` module defines the contracts for authentication, authorization, clustering, compliance, and cloud integrations.
