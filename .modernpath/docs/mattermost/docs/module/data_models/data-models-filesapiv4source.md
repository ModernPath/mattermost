# Data Models: api/v4/source

**Tier:** module
**Angle:** data_models
**Target:** `api/v4/source`

---

# Data Models Documentation: `api/v4/source`

## Overview
This module defines the **OpenAPI 3.0 specifications** for the API v4 subsystem. It serves as the authoritative source for API contracts, defining the structure of request and response payloads (schemas) rather than underlying database persistence layers. The module encompasses data structures for user management, channels, integrations (webhooks, commands, OAuth), system configuration, and enterprise features (compliance, data retention, remote clusters).

**Note:** This documentation focuses on the API schemas and validation rules explicitly defined in the OpenAPI specifications. It does not describe database tables, SQL schemas, or internal persistence mechanisms, as these are not present in the provided API specification files.

---

## Core Schemas

The following data structures are explicitly defined within the module's YAML files.

### User & Authentication
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `User` | Represents a user entity. | `users.yaml` |
| `Status` | Represents the structure of a user's status (e.g., online, away, dnd). | `status.yaml` |
| `IntuneLoginRequest` | Schema for the Intune login request containing the access token. | `users.yaml` |
| `AppError` | Standard error response object. | `users.yaml` |

### Channels & Teams
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `Channel` | Schema representing a channel object. | `channels.yaml` |
| `ChannelListWithTeamData` | Schema representing a list of channels including associated team data. | `channels.yaml` |
| `Team` | Schema representing a team. | `schemes.yaml` |
| `CreateChannelRequest` | Request body for creating a channel, requiring name, display_name, type, and team_id. | `channels.yaml` |
| `CreateDirectChannelRequest` | Request body containing an array of exactly two user IDs. | `channels.yaml` |
| `CreateGroupChannelRequest` | Request body containing an array of 3 to 8 user IDs. | `channels.yaml` |
| `SearchAllChannelsRequest` | Request body for searching channels, supporting term, team_ids, and various exclusion filters. | `channels.yaml` |

### Integrations & Automation
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `IncomingWebhook` | Schema representing an incoming webhook configuration. | `webhooks.yaml` |
| `OutgoingWebhook` | Schema representing an outgoing webhook configuration. | `webhooks.yaml` |
| `Command` | Schema defining the structure of a slash command. | `commands.yaml` |
| `AutocompleteSuggestion` | Schema defining the structure of an autocomplete suggestion. | `commands.yaml` |
| `OAuthApp` | Represents an OAuth 2.0 client application with properties like id, name, description, callback_urls, homepage, is_trusted, and is_public. | `oauth.yaml` |
| `DialogOpenRequest` | Schema for opening a dialog, including trigger_id, url, and dialog object. | `actions.yaml` |
| `DialogSubmitRequest` | Schema for submitting a dialog, including url, channel_id, team_id, and submission data. | `actions.yaml` |
| `DialogLookupRequest` | Schema for looking up dialog elements, including url, channel_id, team_id, and submission data. | `actions.yaml` |
| `DialogLookupResponse` | Schema for lookup response containing a list of options with text and value. | `actions.yaml` |

### System & Configuration
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `Config` | Schema representing Mattermost configuration. | `system.yaml` |
| `SystemStatusResponse` | Schema representing the status of the system, including database and filestore status. | `system.yaml` |
| `ClusterInfo` | Schema representing the information and status of a cluster node. | `cluster.yaml` |
| `Scheme` | Schema representing a permission scheme. | `schemes.yaml` |
| `Role` | Schema representing a system role. | `roles.yaml` |
| `PluginManifest` | Schema representing the metadata and configuration of a plugin. | `plugins.yaml` |
| `PluginManifestWebapp` | Schema representing web app specific plugin metadata. | `plugins.yaml` |
| `PluginStatus` | Schema representing the runtime status of a plugin. | `plugins.yaml` |
| `LdapSettings` | Schema representing LDAP configuration settings. | `ldap.yaml` |
| `LdapDiagnosticResult` | Schema representing the result of an LDAP diagnostic test. | `ldap.yaml` |
| `LDAPGroupsPaged` | Schema representing a paginated list of LDAP groups. | `ldap.yaml` |
| `SamlCertificateStatus` | Schema representing the status of SAML certificates and keys. | `saml.yaml` |
| `ServerLimits` | Represents the structure containing server limit information. | `limits.yaml` |
| `AllowedIPRange` | Schema representing an IP range rule. | `ip_filters.yaml` |
| `TermsOfService` | Schema defining the structure of terms of service data. | `service_terms.yaml` |

### Enterprise & Advanced Features
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `Recap` | Schema representing a channel recap object (AI-generated summary). | `recaps.yaml` |
| `CreateRecapRequest` | Request body schema containing title, channel_ids, and agent_id. | `recaps.yaml` |
| `Compliance` | Schema representing a compliance report object. | `compliance.yaml` |
| `GlobalDataRetentionPolicy` | Schema representing the global data retention policy. | `dataretention.yaml` |
| `DataRetentionPolicyWithTeamAndChannelCounts` | Schema representing a policy including counts of associated teams and channels. | `dataretention.yaml` |
| `DataRetentionPolicyCreate` | Schema for creating a new data retention policy. | `dataretention.yaml` |
| `DataRetentionPolicyWithTeamAndChannelIds` | Schema for patching a policy, including team and channel IDs. | `dataretention.yaml` |
| `AccessControlPolicy` | Schema representing an access control policy. | `access_control.yaml` |
| `ExpressionError` | Schema representing an error in a CEL expression. | `access_control.yaml` |
| `QueryExpressionParams` | Schema for parameters used to query or test expressions. | `access_control.yaml` |
| `AccessControlPolicyTestResponse` | Schema for the results of testing an access control policy. | `access_control.yaml` |
| `AccessControlPolicySearch` | Schema for search criteria for access control policies. | `access_control.yaml` |
| `AccessControlPoliciesWithCount` | Schema for search results including a count. | `access_control.yaml` |
| `AccessControlFieldsAutocompleteResponse` | Schema for autocomplete field suggestions. | `access_control.yaml` |
| `RemoteCluster` | Represents a remote Mattermost cluster configuration and connection details. | `remoteclusters.yaml` |
| `CloudCustomer` | Contains customer details for the cloud installation. | `cloud.yaml` |
| `Product` | Represents a cloud product offering. | `cloud.yaml` |
| `ProductLimits` | Defines the limits for the cloud workspace. | `cloud.yaml` |
| `Subscription` | Contains subscription details. | `cloud.yaml` |
| `Installation` | Contains installation information. | `cloud.yaml` |
| `Address` | Represents a company address. | `cloud.yaml` |
| `PaymentSetupIntent` | Represents a payment setup intent. | `cloud.yaml` |

### Customization & Content
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `PropertyField` | Schema representing a Custom Profile Attribute (CPA) field definition. | `custom_profile_attributes.yaml` |
| `CreateCPAFieldRequest` | Request body containing name, type, and attributes (visibility, sort_order, options, etc.) for creating a field. | `custom_profile_attributes.yaml` |
| `PatchCPAFieldRequest` | Request body for partially updating a field, supporting name, type, and nested attributes. | `custom_profile_attributes.yaml` |
| `PatchCPAValuesRequest` | Array of objects containing field IDs and their new values (string or array of strings). | `custom_profile_attributes.yaml` |
| `Emoji` | Represents the structure of a custom emoji object. | `emoji.yaml` |
| `Post` | Schema representing a post entity. | `content_flagging.yaml` |
| `PropertyValue` | Schema defining the value of a property field for a specific flag. | `content_flagging.yaml` |
| `UserReport` | Schema representing a user report object. | `reports.yaml` |
| `GetPostsForReportingRequest` | Request body defining channel_id, cursor, start_time, and time_field for post retrieval. | `reports.yaml` |

### Jobs & Metrics
| Schema Name | Description | Defined In |
| :--- | :--- | :--- |
| `Job` | Represents a background job entity with properties like id, type, status, and data. | `jobs.yaml` |
| `PerformanceReportRequest` | Anonymous object schema containing version, start, end, counters, and histograms. | `metrics.yaml` |
| `CounterMetric` | Structure defining a counter metric with name, value, timestamp, and labels. | `metrics.yaml` |
| `HistogramMetric` | Structure defining a histogram measurement with name, value, timestamp, and labels. | `metrics.yaml` |

---

## Data Validation Rules

The following validation constraints are explicitly defined in the API specifications.

### Channel Management
*   **Direct Message Creation:** `CreateDirectChannelRequest` must contain exactly 2 user IDs.
*   **Group Message Creation:** `CreateGroupChannelRequest` must contain between 3 and 8 user IDs.
*   **Channel Creation:** `CreateChannelRequest` requires `name`, `display_name`, `type`, and `team_id`.

### User Status
*   **Standard Status:** Valid values are `online`, `away`, `offline`, and `dnd`.
*   **Custom Status Duration:** Must be one of `thirty_minutes`, `one_hour`, `four_hours`, `today`, `this_week`, or `date_and_time`.

### Custom Profile Attributes (CPA)
*   **Visibility:** Must be one of `hidden`, `when_set`, or `always`.
*   **Value Type:** Must be one of `email`, `url`, or `phone`.
*   **Immutability:** Fields with `attrs.protected = true` cannot be modified.
*   **Source Plugin:** `attrs.source_plugin_id` cannot be changed.

### Schemes
*   **Scope:** Must be either `team` or `channel`.

### Integrations
*   **Incoming Webhooks:** Require a `channel_id`.
*   **Outgoing Webhooks:** Require `team_id`, `display_name`, `trigger_words`, and `callback_urls`.
*   **Commands:** Creating a command requires `team_id`, `method`, `trigger`, and `url`.
*   **OAuth Apps:** Creating an app requires `name`, `description`, `callback_urls`, and `homepage`.

### Jobs
*   **Status Transitions:**
    *   `in_progress` can go to `pending`.
    *   `in_progress` or `pending` can go to `cancel_requested`.
    *   `cancel_requested` can go to `canceled`.
    *   Transitions can be bypassed if `force` is true (limiting targets to `pending`, `cancel_requested`, or `canceled`).

### Metrics
*   **Version:** Schema version identifier must be `0.1.0`.

### Recaps
*   **Channel IDs:** Recap creation requires at least one channel ID (`minItems: 1`).

---

## Relationships and Dependencies

The following relationships are implied or explicitly referenced through schema composition and request structures.

*   **Channel and Team:** The `ChannelListWithTeamData` schema explicitly includes associated team data. `CreateChannelRequest` links a channel to a `team_id`.
*   **Scheme and Scope:** Schemes are scoped to either `Team` or `Channel` entities.
*   **Remote Clusters and Teams:** `RemoteCluster` creation requires a `default_team_id`.
*   **Data Retention and Granular Scopes:** `DataRetentionPolicyWithTeamAndChannelCounts` and `DataRetentionPolicyWithTeamAndChannelIds` explicitly link retention policies to specific `Team` and `Channel` entities.
*   **Dialogs and Context:** `DialogSubmitRequest` and `DialogLookupRequest` include `channel_id` and `team_id` to situate the dialog interaction.
*   **Recaps and Channels:** `CreateRecapRequest` contains a list of `channel_ids`.

---

## Persistence, Indexes, and Caching

*   **Database Schemas:** Not determined from available code. The files provided are API specifications (OpenAPI/YAML) and do not contain SQL DDL, migration files, or ORM schema definitions.
*   **Indexes:** Not determined from available code.
*   **Data Migration Patterns:** Not determined from available code.
*   **Caching Strategies:** Not determined from available code.

---

## Entity Relationship Diagram (ERD)

**Status:** Not generated.

**Reason:** The provided data consists of OpenAPI API specifications. While these define JSON data structures and payloads, they do not define the underlying relational database schema (tables, primary keys, foreign keys) required to generate a precise Entity Relationship Diagram (ERD). Relationships listed above are based on API payload composition, not database constraints.


---

## Summary

# Data Models Documentation: `api/v4/source`
