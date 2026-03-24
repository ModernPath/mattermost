# Interfaces: server/enterprise

**Tier:** module
**Angle:** interfaces
**Target:** `server/enterprise`

---

# Interfaces Documentation: `server/enterprise`

## Overview
The `server/enterprise` module functions as a **build-constrained integration hub** rather than a direct provider of REST APIs or network protocols. Its primary interface is the Go package initialization system, which conditionally activates enterprise subsystems based on specific build tags.

The module does not define HTTP endpoints, request/response schemas, or external service clients directly. Instead, it acts as a wiring layer that triggers the registration of features located in imported sub-packages.

## Initialization & Build Protocol

The module utilizes Go build constraints and side-effect imports to manage the inclusion of enterprise features.

### Build Constraints
*   **`enterprise`**: The primary build tag required to include enterprise functionality.
*   **`sourceavailable`**: An alternative build tag used in `local_imports.go` to include specific features (metrics, Elasticsearch) under different licensing conditions.

### Initialization Mechanism
The module employs the **Side-Effect Import** pattern. Files within this module import dependencies using blank identifiers (e.g., `_ "github.com/mattermost/enterprise/ldap"`). This pattern ensures that:
1.  The `init()` functions of the imported packages are executed.
2.  Enterprise features (such as API handlers, plugins, or background workers) are registered with the core application without requiring explicit function calls from the main codebase.

### Conditional Compilation
*   **Active Mode**: When build tags are satisfied, `external_imports.go` and `local_imports.go` are compiled, wiring in the full enterprise feature set.
*   **Placeholder Mode**: When build tags are *not* satisfied, `placeholder.go` is compiled instead. This file provides a minimal valid Go package definition to maintain syntactic validity without activating enterprise logic.

## Integrated Subsystems (Dependencies)

The following interfaces and subsystems are integrated via the import mechanism defined in this module. Note that the specific API endpoints or protocols for these subsystems are defined within their respective packages, not in this module.

### External Enterprise Imports
*Defined in: `server/enterprise/external_imports.go`*

The following internal packages are initialized when the `enterprise` build tag is active:

*   **Account Migration**: `github.com/mattermost/enterprise/account_migration`
*   **Clustering**: `github.com/mattermost/enterprise/cluster`
*   **Compliance**: `github.com/mattermost/enterprise/compliance`
*   **Data Retention**: `github.com/mattermost/enterprise/data_retention`
*   **LDAP**: `github.com/mattermost/enterprise/ldap`
*   **Cloud**: `github.com/mattermost/enterprise/cloud`
*   **Notifications**: `github.com/mattermost/enterprise/notification`
*   **OAuth (Google)**: `github.com/mattermost/enterprise/oauth/google`
*   **OAuth (Office365)**: `github.com/mattermost/enterprise/oauth/office365`
*   **SAML**: `github.com/mattermost/enterprise/saml`
*   **OAuth (OpenID)**: `github.com/mattermost/enterprise/oauth/openid`
*   **Licensing**: `github.com/mattermost/enterprise/license`
*   **IP Filtering**: `github.com/mattermost/enterprise/ip_filtering`
*   **Outgoing OAuth Connections**: `github.com/mattermost/enterprise/outgoing_oauth_connections`
*   **Access Control**: `github.com/mattermost/enterprise/access_control`
*   **Message Export**: `github.com/mattermost/enterprise/message_export`
    *   Actiance Export: `github.com/mattermost/enterprise/message_export/actiance_export`
    *   CSV Export: `github.com/mattermost/enterprise/message_export/csv_export`
    *   Global Relay Export: `github.com/mattermost/enterprise/message_export/global_relay_export`
*   **Push Proxy**: `github.com/mattermost/enterprise/push_proxy`
*   **Auto-Translation**: `github.com/mattermost/enterprise/autotranslation`
*   **Intune**: `github.com/mattermost/enterprise/intune`

### Local Enterprise Imports
*Defined in: `server/enterprise/local_imports.go`*

The following internal packages are initialized when the `enterprise` or `sourceavailable` build tags are active:

*   **Metrics**: `github.com/mattermost/mattermost/server/v8/enterprise/metrics`
*   **Elasticsearch**: `github.com/mattermost/mattermost/server/v8/enterprise/elasticsearch`

## Limitations & Scope

Based on the provided file analysis data, the following details are **not** defined within the `server/enterprise` module itself:

*   **REST/GraphQL Endpoints**: No HTTP routes, controllers, or handlers are defined in this module.
*   **Request/Response Formats**: No JSON structures or protocol buffers are defined here.
*   **Authentication Protocols**: While `ldap`, `saml`, and `oauth` packages are imported, the specific authentication logic is not implemented in this module.
*   **External Service Integrations**: No direct HTTP clients or API calls to third-party services are present in this module's code.
*   **Error Handling**: No error handling logic or status code definitions are present in this module.

To understand the specific APIs, protocols, and integration points for features like LDAP, SAML, or Elasticsearch, one must refer to the documentation or source code of the specific imported packages listed above.


---

## Summary

# Interfaces Documentation: `server/enterprise`
