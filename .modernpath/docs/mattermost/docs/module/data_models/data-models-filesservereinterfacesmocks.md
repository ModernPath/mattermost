# Data Models: server/einterfaces/mocks

**Tier:** module
**Angle:** data_models
**Target:** `server/einterfaces/mocks`

---

# Data Models Documentation: `server/einterfaces/mocks`

## Overview
The module `server/einterfaces/mocks` provides auto-generated mock implementations (test doubles) for various enterprise and platform interfaces. This module does not define data schemas, database tables, or persistent data structures itself. Instead, it utilizes data structures defined in the external package `github.com/mattermost/mattermost/server/public/model` to simulate behavior for unit and integration testing.

The primary data structures defined within this module are the mock structs themselves, which embed `github.com/stretchr/testify/mock` to facilitate testing.

## Mock Data Structures
The following data structures are explicitly defined within the module files. These structs act as containers for mock behavior and expectations.

| Mock Struct Name | Source File | Description |
| :--- | :--- | :--- |
| `OAuthProvider` | `OAuthProvider.go` | Mock struct implementing the OAuthProvider interface. |
| `MetricsInterface` | `MetricsInterface.go` | Mock struct implementing the MetricsInterface. |
| `LdapInterface` | `LdapInterface.go` | Mock struct implementing the LdapInterface. |
| `AutoTranslationInterface` | `AutoTranslationInterface.go` | Mock struct implementing the AutoTranslationInterface. |
| `PolicyAdministrationPointInterface` | `PolicyAdministrationPointInterface.go` | Mock struct implementing the PolicyAdministrationPointInterface. |
| `ClusterInterface` | `ClusterInterface.go` | Mock struct implementing the ClusterInterface. |
| `AccessControlServiceInterface` | `AccessControlServiceInterface.go` | Mock struct implementing the AccessControlServiceInterface. |
| `OutgoingOAuthConnectionInterface` | `OutgoingOAuthConnectionInterface.go` | Mock struct implementing the OutgoingOAuthConnectionInterface. |
| `ClusterMessageHandler` | `ClusterMessageHandler.go` | Mock struct implementing the ClusterMessageHandler interface. |
| `AccessControlSyncJobInterface` | `AccessControlSyncJobInterface.go` | Mock struct implementing the AccessControlSyncJobInterface. |
| `DataRetentionJobInterface` | `DataRetentionJobInterface.go` | Mock struct implementing the DataRetentionJobInterface. |
| `AccountMigrationInterface` | `AccountMigrationInterface.go` | Mock struct implementing the AccountMigrationInterface. |
| `PolicyDecisionPointInterface` | `PolicyDecisionPointInterface.go` | Mock struct implementing the PolicyDecisionPointInterface. |
| `OAuthOutgoingConnectionInterface` | `OAuthOutgoingConnectionInterface.go` | Mock struct implementing the OAuthOutgoingConnectionInterface. |
| `IPFilteringInterface` | `IPFilteringInterface.go` | Mock struct implementing the IPFilteringInterface. |
| `CloudInterface` | `CloudInterface.go` | Mock struct implementing the CloudInterface. |
| `CloudJobInterface` | `CloudJobInterface.go` | Mock struct implementing the CloudJobInterface. |
| `LdapDiagnosticInterface` | `LdapDiagnosticInterface.go` | Mock struct implementing the LdapDiagnosticInterface. |
| `ElasticsearchAggregatorInterface` | `ElasticsearchAggregatorInterface.go` | Mock struct implementing the ElasticsearchAggregatorInterface. |
| `DataRetentionInterface` | `DataRetentionInterface.go` | Mock struct implementing the DataRetentionInterface. |
| `LdapSyncInterface` | `LdapSyncInterface.go` | Mock struct implementing the LdapSyncInterface. |
| `ElasticsearchIndexerInterface` | `ElasticsearchIndexerInterface.go` | Mock struct implementing the ElasticsearchIndexerInterface. |
| `SamlInterface` | `SamlInterface.go` | Mock struct implementing the SamlInterface. |
| `MessageExportJobInterface` | `MessageExportJobInterface.go` | Mock struct implementing the MessageExportJobInterface. |
| `ElasticsearchFixChannelIndexInterface` | `ElasticsearchFixChannelIndexInterface.go` | Mock struct implementing the ElasticsearchFixChannelIndexInterface. |
| `ComplianceInterface` | `ComplianceInterface.go` | Mock struct implementing the ComplianceInterface. |
| `LicenseInterface` | `LicenseInterface.go` | Mock struct implementing the LicenseInterface. |
| `MessageExportInterface` | `MessageExportInterface.go` | Mock struct implementing the MessageExportInterface. |
| `NotificationInterface` | `NotificationInterface.go` | Mock struct implementing the NotificationInterface. |
| `Scheduler` | `Scheduler.go` | Mock struct implementing the Scheduler interface. |
| `MfaInterface` | `MfaInterface.go` | Mock struct implementing the MfaInterface. |
| `IntuneInterface` | `IntuneInterface.go` | Mock struct implementing the IntuneInterface. |
| `PushProxyInterface` | `PushProxyInterface.go` | Mock struct implementing the PushProxyInterface. |
| `IndexerJobInterface` | `IndexerJobInterface.go` | Mock struct implementing the IndexerJobInterface. |

## Referenced External Data Models
The mocks in this module reference data types defined in `github.com/mattermost/mattermost/server/public/model` and other external packages. The field definitions and constraints for these models are not present in this module.

### Authentication & Identity
*   `*model.User`: Used in `LdapInterface`, `OAuthProvider`, `SamlInterface`, `IntuneInterface`.
*   `*model.SSOSettings`: Used in `OAuthProvider`.
*   `*model.SamlAuthRequest`: Used in `SamlInterface`.
*   `*saml2.AssertionInfo`: Used in `SamlInterface`.
*   `*model.OutgoingOAuthConnection`: Used in `OutgoingOAuthConnectionInterface`.
*   `*model.OutgoingOAuthConnectionToken`: Used in `OutgoingOAuthConnectionInterface`.
*   `*model.OutgoingOAuthConnectionGrantType`: Used in `OAuthOutgoingConnectionInterface`.
*   `*model.License`: Used in `LicenseInterface`.

### Access Control & Policy
*   `model.AccessDecision`: Used in `AccessControlServiceInterface`, `PolicyDecisionPointInterface`.
*   `[]model.CELExpressionError`: Used in `AccessControlServiceInterface`, `PolicyAdministrationPointInterface`.
*   `*model.VisualExpression`: Used in `AccessControlServiceInterface`, `PolicyAdministrationPointInterface`.
*   `[]*model.ChannelMember`: Used in `AccessControlServiceInterface`, `PolicyAdministrationPointInterface`.
*   `[]*model.AccessControlPolicy`: Used in `AccessControlServiceInterface`, `PolicyAdministrationPointInterface`.
*   `map[string][]string`: Used in `AccessControlServiceInterface`, `PolicyAdministrationPointInterface`.
*   `[]*model.User`: Used in `AccessControlServiceInterface`, `PolicyAdministrationPointInterface`.
*   `*model.AllowedIPRanges`: Used in `IPFilteringInterface`, `CloudInterface`.

### Cluster & Infrastructure
*   `map[string][]model.FileData`: Used in `ClusterInterface`.
*   `[]*model.ClusterInfo`: Used in `ClusterInterface`.
*   `[]*model.ClusterStats`: Used in `ClusterInterface`.
*   `model.PluginStatuses`: Used in `ClusterInterface`.
*   `map[string]*model.WSQueues`: Used in `ClusterInterface`.

### Jobs & Workers
*   `*model.Job`: Used in `LdapInterface`, `MessageExportInterface`, `Scheduler`.
*   `jobs.Scheduler`: Used in `AutoTranslationInterface`, `AccessControlSyncJobInterface`, `DataRetentionJobInterface`, `CloudJobInterface`, `ElasticsearchAggregatorInterface`, `LdapSyncInterface`, `MessageExportJobInterface`, `PushProxyInterface`.
*   `model.Worker`: Used in `AutoTranslationInterface`, `AccessControlSyncJobInterface`, `DataRetentionJobInterface`, `CloudJobInterface`, `ElasticsearchAggregatorInterface`, `ElasticsearchIndexerInterface`, `LdapSyncInterface`, `MessageExportJobInterface`, `ElasticsearchFixChannelIndexInterface`, `PushProxyInterface`, `IndexerJobInterface`.

### Data Retention & Compliance
*   `*model.RetentionPolicyWithTeamAndChannelCounts`: Used in `DataRetentionInterface`.
*   `*model.RetentionPolicyForChannelList`: Used in `DataRetentionInterface`.
*   `*model.ChannelsWithCount`: Used in `DataRetentionInterface`.
*   `*model.GlobalRetentionPolicy`: Used in `DataRetentionInterface`.
*   `*model.RetentionPolicyWithTeamAndChannelCountsList`: Used in `DataRetentionInterface`.
*   `*model.RetentionPolicyForTeamList`: Used in `DataRetentionInterface`.
*   `*model.TeamsWithCount`: Used in `DataRetentionInterface`.
*   `[]model.LdapDiagnosticResult`: Used in `LdapDiagnosticInterface`.

### Cloud & Billing
*   `*model.Subscription`: Used in `CloudInterface`.
*   `*model.SubscriptionHistory`: Used in `CloudInterface`.
*   `*model.CloudCustomer`: Used in `CloudInterface`.
*   `*model.ProductLimits`: Used in `CloudInterface`.
*   `*model.Product`: Used in `CloudInterface`.
*   `*model.Installation`: Used in `CloudInterface`.
*   `[]*model.Invoice`: Used in `CloudInterface`.

### Translation & Notifications
*   `model.Translation`: Used in `AutoTranslationInterface`.
*   `*model.PushNotification`: Used in `NotificationInterface`.

### LDAP
*   `*model.Group`: Used in `LdapInterface`.
*   `map[string]string`: Used in `LdapInterface` (for user attributes).

## Persistence & Schemas
*   **Database Schemas:** Not determined from available code. This module contains mocks and does not define database tables or migration files.
*   **Caching:** Not determined from available code. While some interfaces (like `MetricsInterface`) mock methods related to cache counters, no caching data structures or strategies are defined within this module.
*   **Data Migration:** Not applicable.

## Entity Relationships
No entity relationships (e.g., foreign keys, associations) are defined within this module. The mocks return pointers to structs defined in external packages, but the relationships between those entities are handled by the underlying implementations being mocked, not by the code in `server/einterfaces/mocks`.

## Data Validation
*   **Validation Rules:** Not determined from available code. The mocks rely on the test setup to provide return values; they do not enforce validation logic on the data structures they return.

## Dependencies
The module depends on the following external packages for data types and mock infrastructure:
*   `github.com/stretchr/testify/mock`: Provides the mocking framework.
*   `github.com/mattermost/mattermost/server/public/model`: Provides the majority of the data model types referenced by the mocks.
*   `github.com/mattermost/mattermost/server/public/shared/request`: Provides request context types.
*   `github.com/mattermost/mattermost/server/v8/einterfaces/jobs`: Provides job scheduler and worker interfaces.
*   `github.com/mattermost/logr/v2`: Provides logger metrics collector types.
*   `github.com/mattermost/gosaml2`: Provides SAML assertion types.


---

## Summary

# Data Models Documentation: `server/einterfaces/mocks`
