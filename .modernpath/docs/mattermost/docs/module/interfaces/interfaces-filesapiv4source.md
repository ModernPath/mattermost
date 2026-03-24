# Interfaces: api/v4/source

**Tier:** module
**Angle:** interfaces
**Target:** `api/v4/source`

---

# Interfaces Documentation: `api/v4/source`

## Overview

The `api/v4/source` module defines the complete RESTful API contract (OpenAPI 3.0.0 specification) for the system. It serves as the authoritative source for external integrations, client applications, and internal service communication.

### Base Configuration
*   **Base Path:** `/api/v4`
*   **Protocol:** HTTP(S)
*   **Data Format:** `application/json` for all request and response bodies.
*   **Documentation Standard:** OpenAPI 3.0.0 (Swagger).

### Core Protocols & Integration Points

#### Authentication
*   **Mechanisms:** Supports Session Tokens and Personal Access Tokens.
*   **Endpoints:**
    *   `POST /api/v4/users/login`: Standard credential-based authentication.
    *   `POST /api/v4/users/logout`: Terminates the user session.
    *   `POST /api/v4/users/login/cws`: Auto-authentication via Cloud Web Server token.
    *   `POST /api/v4/users/login/intune`: Authentication via Microsoft Entra ID tokens for Intune MAM.
    *   `POST /api/v4/users/sso`: SSO code exchange (Deprecated).
*   **WebSocket Authentication:** Supports authentication via cookie, `Authorization` header, or an authentication challenge JSON message.

#### Rate Limiting
*   **Headers:** Rate limit status is communicated via standard HTTP headers:
    *   `X-Ratelimit-Limit`
    *   `X-Ratelimit-Remaining`
    *   `X-Ratelimit-Reset`

#### Pagination
*   **Parameters:** Uses `page` and `per_page` query parameters.
*   **Constraints:**
    *   Maximum items per page: 200 (requests exceeding this are silently truncated).
    *   Default `per_page`: 60.

#### Error Handling
*   **Standard Codes:** Utilizes standard HTTP status codes (200, 201, 400, 401, 403, 404, 500, 501, etc.).
*   **Response Format:** Errors return a JSON object containing `id`, `message`, `request_id`, `status_code`, and `is_oauth`.

---

## API Endpoints

### User & Status Management
*   **File:** `users.yaml`, `status.yaml`, `custom_profile_attributes.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v4/users/login` | Authenticate user. | No permission required. |
| `POST` | `/api/v4/users/logout` | Logout user. | Authenticated. |
| `GET` | `/api/v4/users/{user_id}/status` | Get user status. | Authenticated. |
| `POST` | `/api/v4/users/{user_id}/status` | Update user status (online, away, dnd, offline). | `edit_other_users` permission for other users. |
| `POST` | `/api/v4/users/{user_id}/status/custom` | Set custom status. | User's own status only. |
| `DELETE` | `/api/v4/users/{user_id}/status/custom` | Unset custom status. | User's own status only. |
| `GET` | `/api/v4/users/profile/fields` | List Custom Profile Attributes (CPA). | Authenticated. |
| `POST` | `/api/v4/users/profile/fields` | Create CPA field. | `manage_system` permission. |
| `PATCH` | `/api/v4/users/profile/fields/{field_id}` | Patch CPA field. | `manage_system` permission. |
| `DELETE` | `/api/v4/users/profile/fields/{field_id}` | Delete CPA field. | `manage_system` permission. |

### Channels & Communication
*   **File:** `channels.yaml`, `commands.yaml`, `reactions.yaml`, `bookmarks.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v4/channels` | Create a public or private channel. | `create_public_channel` or `create_private_channel`. |
| `POST` | `/api/v4/channels/direct` | Create a direct message channel. | `create_direct_channel` or `manage_system`. |
| `POST` | `/api/v4/channels/group` | Create a group message channel. | `create_group_channel`. |
| `GET` | `/api/v4/channels` | List all channels. | `manage_system` permission. |
| `POST` | `/api/v4/channels/search` | Search channels. | Authenticated. |
| `POST` | `/api/v4/commands` | Create a slash command. | `manage_slash_commands`. |
| `GET` | `/api/v4/commands` | List commands. | `manage_slash_commands` (if custom). |
| `POST` | `/api/v4/commands/autocomplete` | List autocomplete commands. | `view_team`. |
| `POST` | `/api/v4/commands/suggestions` | Get command suggestions. | `view_team`. |
| `PUT` | `/api/v4/commands/{command_id}` | Update command. | `manage_slash_commands`. |
| `DELETE` | `/api/v4/commands/{command_id}` | Delete command. | `manage_slash_commands`. |

### Integrations (Webhooks, OAuth, Plugins, Actions)
*   **File:** `webhooks.yaml`, `oauth.yaml`, `plugins.yaml`, `actions.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v4/hooks/incoming` | Create incoming webhook. | `manage_webhooks`. |
| `GET` | `/api/v4/hooks/incoming` | List incoming webhooks. | `manage_webhooks`. |
| `DELETE` | `/api/v4/hooks/incoming/{hook_id}` | Delete incoming webhook. | `manage_webhooks`. |
| `POST` | `/api/v4/hooks/outgoing` | Create outgoing webhook. | `manage_webhooks`. |
| `POST` | `/api/v4/actions/dialogs/open` | Open interactive dialog. | Authenticated. |
| `POST` | `/api/v4/actions/dialogs/submit` | Submit dialog data. | Authenticated. |
| `POST` | `/api/v4/actions/dialogs/lookup` | Lookup dialog elements. | Authenticated. |
| `POST` | `/api/v4/oauth/apps` | Create OAuth app. | `manage_oauth`. |
| `GET` | `/api/v4/oauth/apps` | List OAuth apps. | `manage_oauth` or `manage_system_wide_oauth`. |
| `POST` | `/api/v4/plugins` | Upload plugin. | `manage_system`. |
| `GET` | `/api/v4/plugins` | List plugins. | `manage_system`. |
| `POST` | `/api/v4/plugins/{plugin_id}/enable` | Enable plugin. | `manage_system`. |
| `POST` | `/api/v4/plugins/{plugin_id}/disable` | Disable plugin. | `manage_system`. |

### System Administration & Configuration
*   **File:** `system.yaml`, `cluster.yaml`, `roles.yaml`, `permissions.yaml`, `schemes.yaml`, `ldap.yaml`, `saml.yaml`, `elasticsearch.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v4/system/ping` | Check system health. | No authentication required. |
| `GET` | `/api/v4/system/timezones` | Get supported timezones. | Logged in. |
| `POST` | `/api/v4/database/recycle` | Recycle DB connections. | `manage_system`. |
| `POST` | `/api/v4/email/test` | Test email configuration. | `manage_system`. |
| `GET` | `/api/v4/cluster/status` | Get cluster status. | `manage_system`. |
| `GET` | `/api/v4/roles` | List all roles. | `manage_system`. |
| `PATCH` | `/api/v4/roles/{role_id}` | Patch role permissions. | `manage_system` or `sysconsole_write_user_management_permissions`. |
| `POST` | `/api/v4/permissions/ancillary` | Get ancillary permissions. | Authenticated. |
| `GET` | `/api/v4/schemes` | List schemes. | `manage_system`. |
| `POST` | `/api/v4/schemes` | Create scheme. | `manage_system`. |
| `POST` | `/api/v4/ldap/sync` | Sync LDAP users. | `manage_system`. |
| `POST` | `/api/v4/ldap/test` | Test LDAP config. | `manage_system`. |
| `GET` | `/api/v4/saml/metadata` | Get SAML metadata. | No permission required. |
| `POST` | `/api/v4/elasticsearch/test` | Test Elasticsearch. | `manage_system`. |

### Enterprise, Compliance & Governance
*   **File:** `compliance.yaml`, `dataretention.yaml`, `content_flagging.yaml`, `reports.yaml`, `access_control.yaml`, `recaps.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v4/compliance/reports` | Create compliance report. | `manage_system`. |
| `GET` | `/api/v4/compliance/reports` | List compliance reports. | `manage_system`. |
| `GET` | `/api/v4/data_retention/policies` | Get granular retention policies. | `sysconsole_read_compliance_data_retention`. |
| `POST` | `/api/v4/data_retention/policies` | Create retention policy. | `sysconsole_write_compliance_data_retention`. |
| `GET` | `/api/v4/content_flagging/config` | Get content flagging config. | Enterprise Advanced license. |
| `POST` | `/api/v4/content_flagging/post/{post_id}` | Flag a post. | Enterprise Advanced license. |
| `DELETE` | `/api/v4/content_flagging/post/{post_id}` | Remove flagged post. | Enterprise Advanced license. |
| `GET` | `/api/v4/reports/users` | Get users for reporting. | `sysconsole_read_user_management_users`. |
| `POST` | `/api/v4/reports/posts` | Get posts for reporting. | `manage_system`, Enterprise license. |
| `PUT` | `/api/v4/access_control_policies` | Create access control policy. | `manage_system`. |
| `POST` | `/api/v4/access_control_policies/cel/check` | Check CEL syntax. | `manage_system`. |
| `POST` | `/api/v4/recaps` | Create AI recap. | Authenticated, Min server v11.2. |
| `GET` | `/api/v4/recaps` | List recaps. | Authenticated. |

### Cloud & Infrastructure
*   **File:** `cloud.yaml`, `remoteclusters.yaml`, `ip_filters.yaml`, `limits.yaml`, `jobs.yaml`, `metrics.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v4/cloud/limits` | Get cloud limits. | Cloud license. |
| `POST` | `/api/v4/cloud/payment` | Create payment setup intent. | `manage_system`, Cloud license. |
| `GET` | `/api/v4/remote_clusters` | List remote clusters. | `manage_secure_connections` or `manage_shared_channels`. |
| `POST` | `/api/v4/remote_clusters` | Create remote cluster. | `manage_secure_connections`. |
| `GET` | `/api/v4/ip_filtering` | Get IP filters. | Internal use, Cloud workspace. |
| `POST` | `/api/v4/ip_filtering` | Apply IP filters. | Internal use, Cloud workspace. |
| `GET` | `/api/v4/limits` | Get server limits. | `sysconsole_read_user_management_users`. |
| `GET` | `/api/v4/jobs` | List jobs. | `manage_jobs`. |
| `POST` | `/api/v4/jobs` | Create job. | `manage_jobs`. |
| `POST` | `/api/v4/client_perf` | Submit performance metrics. | Min server v9.9.0. |

### Other Features
*   **File:** `emoji.yaml`, `service_terms.yaml`, `imports.yaml`, `bleve.yaml`, `preferences.yaml`

| Method | Path | Purpose | Auth/Constraints |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v4/emoji` | Create custom emoji. | Authenticated. |
| `GET` | `/api/v4/emoji` | List emojis. | Authenticated. |
| `DELETE` | `/api/v4/emoji/{emoji_id}` | Delete emoji. | `manage_team`, `manage_system`, or creator. |
| `GET` | `/api/v4/terms_of_service` | Get Terms of Service. | Authenticated. |
| `POST` | `/api/v4/terms_of_service` | Create Terms of Service. | `manage_system`. |
| `GET` | `/api/v4/imports` | List import files. | `manage_system`. |
| `DELETE` | `/api/v4/imports/{import_name}` | Delete import file. | `manage_system`. |

---

## Data Structures (Schemas)

The module defines a comprehensive set of reusable schemas referenced across endpoints. Key schemas include:

*   **Standard Responses:** `StatusOK`, `AppError`, `BadRequest`, `Unauthorized`, `Forbidden`, `NotFound`, `NotImplemented`.
*   **Core Entities:** `User`, `Channel`, `Team`, `Post`, `Command`, `Emoji`.
*   **Configuration:** `Config`, `OAuthApp`, `Scheme`, `Role`, `PluginManifest`.
*   **Enterprise:** `Compliance`, `DataRetentionPolicy`, `AccessControlPolicy`.
*   **System:** `SystemStatusResponse`, `Job`, `ClusterInfo`.

---

## Dependencies

### Internal Dependencies
The module heavily relies on internal schema references defined in an OpenAPI components structure (e.g., `#/components/schemas/User`, `#/components/responses/Unauthorized`).

### External Dependencies
*   **Runtime:** HTTP, OpenAPI Specification 3.0.
*   **Integrations:**
    *   **LDAP/Active Directory:** For user synchronization and authentication (`ldap.yaml`).
    *   **SAML:** For SSO authentication (`saml.yaml`).
    *   **Elasticsearch:** For search indexing (`elasticsearch.yaml`).
    *   **AWS S3:** For file storage testing (`system.yaml`).
    *   **Microsoft Intune:** For MAM authentication (`users.yaml`).

---

## Usage Patterns

1.  **User Alias:** The string `me` can be substituted for a user ID in paths to refer to the authenticated user.
2.  **Soft Deletes:** Several resources (e.g., Schemes, Recaps) utilize soft deletes, marking items as deleted rather than removing them immediately.
3.  **Asynchronous Processing:** Operations like creating recaps or exporting reports initiate background jobs, returning immediately while processing occurs server-side.
4.  **Permission Scoping:** Many endpoints check permissions dynamically based on the resource context (e.g., `manage_system` for global actions vs `manage_team` for team-scoped actions).
5.  **Version Constraints:** Specific endpoints enforce minimum server versions (e.g., Intune login requires v11.2+, Metrics requires v9.9.0+).


---

## Summary

# Interfaces Documentation: `api/v4/source`
