# Code Structure: api/v4/source

**Tier:** module
**Angle:** code_structure
**Target:** `api/v4/source`

---

# Code Structure Documentation: `api/v4/source`

## Overview
The `api/v4/source` module contains the OpenAPI 3.0.0 specifications for the Mattermost REST API v4. This module is organized as a collection of domain-specific YAML configuration files that define the API contract, including endpoints, request/response schemas, authentication schemes, and business logic constraints.

## Directory Organization
The module follows a flat file structure where each YAML file represents a distinct functional subsystem of the API.

### Key Functional Files
*   **Core Entities:**
    *   `users.yaml`: Authentication flows (Login, SSO, Intune MAM) and session management.
    *   `channels.yaml`: Lifecycle management for public, private, direct, and group channels.
    *   `roles.yaml`: RBAC (Role-Based Access Control) management.
    *   `preferences.yaml`: User-specific settings.
*   **Integration & Extensibility:**
    *   `plugins.yaml`: Plugin lifecycle (upload, install, enable/disable).
    *   `webhooks.yaml`: Incoming and outgoing webhook configurations.
    *   `actions.yaml`: Interactive dialogs for integrations.
    *   `commands.yaml`: Slash command management and autocomplete.
    *   `oauth.yaml`: OAuth 2.0 client application management.
*   **Enterprise & Compliance:**
    *   `compliance.yaml`: Compliance report generation and retrieval.
    *   `dataretention.yaml`: Global and granular data retention policies.
    *   `content_flagging.yaml`: Enterprise content moderation and review workflows.
    *   `access_control.yaml`: CEL (Common Expression Language) based policy management.
*   **System Administration:**
    *   `system.yaml`: Health checks (ping), database recycling, and configuration testing.
    *   `ldap.yaml` / `saml.yaml`: External authentication provider configurations.
    *   `elasticsearch.yaml` / `bleve.yaml`: Search index administration.
    *   `jobs.yaml`: Background job scheduling and monitoring.
*   **Metadata & Documentation:**
    *   `introduction.yaml`: Global API conventions, rate limiting, and WebSocket protocols.
    *   `limits.yaml`: Server capacity and constraint definitions.

## Architectural Patterns

### 1. RESTful Resource Organization
The API follows standard REST patterns, with endpoints grouped by resource paths. 
*   **CRUD Operations:** Demonstrated in `schemes.yaml`, `webhooks.yaml`, and `emoji.yaml`.
*   **Soft Deletion:** Explicitly used in `schemes.yaml` where resources are marked as deleted in the database rather than purged.
*   **Asynchronous Processing:** Patterns for long-running tasks are found in `recaps.yaml` (AI generation) and `jobs.yaml` (background tasks).

### 2. Standardized Error Handling
Error responses are standardized across the module using shared component references (`#/components/responses/`).
*   **Common Codes:** 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Internal Server Error), and 501 (Not Implemented).
*   **Structure:** Defined in `introduction.yaml`, errors include an `id`, `message`, `request_id`, and `status_code`.

### 3. Permission and Version Gating
The specifications include metadata-level business rules for enforcement:
*   **Permission Constraints:** Most administrative files (e.g., `imports.yaml`, `compliance.yaml`) explicitly require `manage_system` permissions.
*   **Server Versioning:** Endpoints often specify a `Minimum Server Version` (e.g., 11.2 for `recaps.yaml`, 5.6 for `actions.yaml`).
*   **License Gating:** Certain features (e.g., `content_flagging.yaml`, `dataretention.yaml`) are explicitly marked as requiring Enterprise licenses.

### 4. Pagination Patterns
Two primary pagination schemes are evidenced:
*   **Offset-based:** Standard `page` and `per_page` parameters (default 60, max 200) as described in `introduction.yaml`.
*   **Cursor-based:** Opaque, base64-encoded cursors used for high-volume data like compliance posts in `reports.yaml`.

## Key Data Structures
The following schemas are frequently referenced across multiple files:
*   `StatusOK`: A standard success confirmation object.
*   `User`: The primary user entity (referenced in `users.yaml`, `reports.yaml`, etc.).
*   `Channel`: The primary channel entity (referenced in `channels.yaml`, `schemes.yaml`).
*   `AppError`: The standard error structure for failed requests.

## Dependency Graph (Internal)
The module relies heavily on internal references to maintain consistency.

```mermaid
graph TD
    subgraph "API v4 Source"
        Introduction[introduction.yaml] --> CommonAuth[Auth Conventions]
        Introduction --> CommonErrors[Error Schemas]
        
        System[system.yaml] --> StatusOK[#/components/schemas/StatusOK]
        Users[users.yaml] --> UserSchema[#/components/schemas/User]
        
        Channels[channels.yaml] --> StatusOK
        Channels --> ChannelSchema[#/components/schemas/Channel]
        
        Jobs[jobs.yaml] --> JobSchema[#/components/schemas/Job]
        
        Plugins[plugins.yaml] --> Manifest[#/components/schemas/PluginManifest]
    end
```

## External Dependencies
Based on the provided data, the module interacts with the following external standards and protocols:
*   **OpenAPI 3.0.0:** The underlying specification format.
*   **Common Expression Language (CEL):** Used in `access_control.yaml` for policy evaluation.
*   **Microsoft Intune MAM:** Specific authentication integration defined in `users.yaml`.
*   **LDAP/AD & SAML:** External identity provider protocols defined in `ldap.yaml` and `saml.yaml`.
*   **AWS S3:** Storage integration testing defined in `system.yaml`.


---

## Summary

# Code Structure Documentation: `api/v4/source`
