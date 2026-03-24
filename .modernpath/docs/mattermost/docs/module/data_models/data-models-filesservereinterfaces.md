# Data Models: server/einterfaces

**Tier:** module
**Angle:** data_models
**Target:** `server/einterfaces`

---

# Data Models Documentation: server/einterfaces

## Overview
The `server/einterfaces` module defines the core abstractions and data structures for Mattermost Enterprise features. From a data perspective, this module provides the interfaces for managing complex entities such as data retention policies, access control rules, cloud billing structures, and cluster-wide operational state. It serves as the contract layer between the core application logic and the specialized enterprise persistence and telemetry implementations.

## Entity Definitions

Based on the provided interface definitions and method signatures, the following entities and their attributes are explicitly identified:

### Access Control & Policies
*   **AccessControlPolicy**: An entity managed by the `PolicyAdministrationPointInterface`. It includes rules defined via Common Expression Language (CEL).
    *   *Attributes*: ID, Name (implied by `NormalizePolicy`), Rule Attributes (key-value pairs).
*   **VisualExpression**: A representation of a CEL expression as an Abstract Syntax Tree (AST).
*   **AccessDecision**: A data structure returned by the `PolicyDecisionPointInterface` representing an authorization result.

### Data Retention
*   **GlobalRetentionPolicy**: A system-wide policy for data cleanup.
*   **RetentionPolicy**: Granular policies that can be associated with specific teams or channels.
    *   *Attributes*: ID, Team Count, Channel Count.
*   **RetentionPolicyWithTeamAndChannelCounts**: An enriched data model used for list views and management UI.

### Cloud & Billing
*   **CloudCustomer**: Represents a customer in the cloud subsystem.
    *   *Attributes*: Address information.
*   **Subscription**: Represents a service plan.
    *   *Attributes*: History events, user counts.
*   **Product**: Defines available cloud or self-hosted offerings.
*   **Invoice**: Billing records associated with a subscription.
    *   *Attributes*: PDF data, filename.
*   **ProductLimits**: Defines usage constraints for a specific cloud tier.

### Cluster & Infrastructure
*   **ClusterInfo**: Data structure containing metadata about a specific node in the cluster.
*   **ClusterStats**: Operational statistics for the cluster.
*   **AllowedIPRanges**: A collection of CIDR blocks or IP addresses used for network-level access control.
*   **WSQueues**: Information regarding WebSocket message queues.

### Authentication & Directory
*   **LDAP User/Group**: Representations of external directory entities mapped to internal models.
*   **SAML Metadata/Assertion**: Data structures for XML-based identity exchange.
*   **OAuthProvider**: A registry-based structure for third-party identity providers.

### Operational Metrics
*   **MetricsInterface**: While not a persistent entity, it defines the schema for system observability, including:
    *   Counters: HTTP Requests, Logins (Success/Fail), Cache Hits/Misses (ETag, MemCache), WebSocket Events, Job Activity.
    *   Gauges: Active WebSocket Connections, Cluster Health Score, Replica Lag, Queue Depths.
    *   Histograms/Durations: API Endpoint Latency, Plugin Hook Execution, Search Durations.

## Relationships

The following relationships are explicitly evidenced by the interface methods:

*   **Retention Policy Associations**:
    *   A `RetentionPolicy` has a many-to-many relationship with `Teams` (via `AddTeamsToPolicy` / `RemoveTeamsFromPolicy`).
    *   A `RetentionPolicy` has a many-to-many relationship with `Channels` (via `AddChannelsToPolicy` / `RemoveChannelsFromPolicy`).
*   **Cloud Billing Hierarchy**:
    *   A `Subscription` has many `Invoices` (via `GetInvoicesForSubscription`).
    *   A `Subscription` has many `SubscriptionHistoryEvents`.
*   **Access Control Mapping**:
    *   `AccessControlPolicy` can reference specific `FieldIDs` within its rules.
*   **Account Migration**:
    *   Users can be mapped between `AuthServices` (e.g., LDAP to SAML) via a user map.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    RETENTION_POLICY ||--o{ TEAM : "applies_to"
    RETENTION_POLICY ||--o{ CHANNEL : "applies_to"
    CLOUD_CUSTOMER ||--o{ SUBSCRIPTION : "owns"
    SUBSCRIPTION ||--o{ INVOICE : "generates"
    SUBSCRIPTION ||--o{ SUBSCRIPTION_HISTORY : "tracks"
    ACCESS_CONTROL_POLICY ||--o{ CEL_EXPRESSION : "contains"
    USER ||--o{ AUTH_SERVICE_MAP : "migrates_via"
```

## Data Validation Rules

The module defines several critical validation patterns:

*   **IP Filtering**: Validation of `AllowedIPRanges` against incoming request source IPs (`ip_filtering.go`).
*   **Intune MAM**:
    *   Token validation against Microsoft's JWKS endpoint.
    *   Audience claim validation against `IntuneScope` for tenant isolation.
*   **CEL Expressions**: The `PolicyAdministrationPointInterface` provides `CheckExpression` to validate the syntax and logic of access control rules.
*   **Business Email**: The `CloudInterface` includes `ValidateBusinessEmail` to enforce domain-based registration rules.
*   **SAML**: Validation of provider attributes against user data during login.

## Caching Strategies

Explicit caching mechanisms are identified in the following areas:

*   **Cloud Data**: `InvalidateCaches` method in `CloudInterface` for clearing product and subscription metadata.
*   **Access Control**: `IncrementAccessControlCacheInvalidation` in `MetricsInterface` indicates a cache for policy evaluation results.
*   **General Telemetry**: The `MetricsInterface` tracks hits, misses, and invalidations for:
    *   ETag Cache
    *   Memory Cache (Global and Session-specific)

## Persistence Patterns

While actual database schemas are not provided, the interfaces indicate the following persistence behaviors:

*   **Asynchronous Jobs**: Compliance, Message Export, and LDAP Synchronization are handled as `Job` entities created and tracked in the database.
*   **Audit Logging**: The `CloudInterface` manages `AuditLoggingCert` entities for secure log transmission.
*   **Atomic Increments**: The `MetricsInterface` suggests a fire-and-forget or internal state management for counters, likely backed by a time-series database or Prometheus collector.
*   **Soft Deletion/Lifecycle**: Interfaces for Policies (Retention and Access Control) include explicit `Delete` methods, implying lifecycle management in the underlying store. Noted "database" side effects in `pap.go`, `data_retention.go`, and `ldap.go`.


---

## Summary

# Data Models Documentation: server/einterfaces
