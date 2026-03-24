# User Authentication

**Category:** infrastructure
**Status:** active
**Owner:** auto-detected

# Architectural Pattern: User Authentication

## 1. What it is
The **User Authentication** pattern in this codebase is a centralized infrastructure service responsible for identity verification, session management, and credential validation. It acts as a gatekeeper between the transport layer (API/WebSockets) and the core business logic. Rather than being a monolithic block, it is implemented as a decoupled system that bridges the core `channels` logic with `enterprise` extensions and persistent storage via the `sqlstore`.

## 2. How it works
The pattern operates through a layered approach involving several key components:

*   **Core Logic (`app/users`):** This serves as the primary orchestrator. It handles the business rules for login, password hashing, and account state management (e.g., active, deleted, or locked).
*   **Persistence Layer (`sqlstore`):** Authentication state is backed by the SQL store, which manages the lifecycle of `User`, `Session`, and `Token` data models. This layer ensures that authentication is stateful and can be validated across multiple server instances.
*   **Enterprise Interfaces (`einterfaces`):** The pattern uses an interface-driven design to support pluggable authentication providers. While core logic handles local email/password auth, the `enterprise` subsystem implements more complex protocols like **SAML, LDAP, and OAuth/SSO** by satisfying these interfaces.
*   **Session Lifecycle:** Upon successful credential verification, the system generates a unique session token. This token is mapped to a user ID and stored in the database. Subsequent requests include this token (typically in a header), which the infrastructure validates against the `sqlstore` before granting access to protected use cases.

## 3. When to Use
*   **Identity Verification:** Whenever a request needs to be tied to a specific internal user entity.
*   **Multi-Provider Environments:** When the application must support a mix of local credentials and external identity providers (IdPs) like Active Directory or Okta.
*   **Session-Based Access Control:** When the application requires stateful tracking of user activity and the ability to revoke access (e.g., "Logout from all devices").

## 4. When Not to Use
*   **Public Content Delivery:** For serving static assets or public-facing documentation where the overhead of database-backed session validation is unnecessary.
*   **Internal Service-to-Service Communication:** For low-latency internal microservices, a shared secret or mTLS approach is often preferred over the full User Authentication flow.
*   **Anonymized Data Collection:** In contexts like the `telemetry` service, where data should be decoupled from specific user identities to ensure privacy.

## 5. Key Benefits
*   **Centralized Security Logic:** By housing auth logic in `app/users` and `sqlstore`, security patches and audit logging can be applied in one place rather than being scattered across the codebase.
*   **Extensibility:** The use of `einterfaces` allows the core platform to remain lightweight while enabling enterprise-grade features (SSO/SAML) to be injected as needed.
*   **Consistency:** Ensures that identity is handled identically across different communication channels (REST API vs. WebSockets).
*   **Auditability:** The persistence of sessions in the `sqlstore` provides a clear audit trail of when and where users accessed the system.





## Adoptions (1)

### Channels Core

- **Conformance:** 80.0%
- **Status:** detected
- **Drift Severity:** none

In the **Channels Core** subsystem, the **User Authentication** pattern is implemented as a foundational infrastructure layer integrated directly into the API v4 routing and request-handling lifecycle. The subsystem manages identity verification through a combination of session-based authentication for users and token-based authentication for programmatic actors like bots.

### Implementation Approach
Authentication is enforced at the routing level within the `api4` package. When a request enters the system, the `api4/api.go` router directs it through middleware that validates the actor's identity. Beyond basic identity verification, the subsystem employs an **Attribute-Based Access Control (ABAC)** framework. This framework evaluates the authenticated user's permissions against specific policies using **Common Expression Language (CEL)**, ensuring that authentication leads to granular, context-aware authorization.

### Key Files
*   **`server/channels/api4/api.go`**: The central entry point that initializes URL routing and organizes endpoints, serving as the hook point for authentication middleware.
*   **`server/channels/api4/access_control.go`**: Implements the logic for managing ABAC policies and validating access expressions, which determines what an authenticated user can do.
*   **`server/channels/api4/bot.go`**: Manages the lifecycle and authentication credentials for bot accounts, which function as specialized user entities.
*   **`server/channels/api4/apitestlib.go`**: Provides the testing infrastructure to simulate authenticated states, session management, and license validation during integration tests.

### Notable Aspects
*   **CEL Integration**: A significant design choice is the use of **Common Expression Language (CEL)** within `access_control.go` to evaluate access policies dynamically, allowing for more complex logic than standard Role-Based Access Control (RBAC).
*   **Local Routing**: The presence of "local" files (e.g., `access_control_local.go`, `bot_local.go`) indicates a specialized authentication path for local server communication (e.g., via Unix domain sockets), which may bypass standard network-based authentication headers.
*   **Audit Integration**: Authentication events are tightly coupled with audit logging (`audit_logging.go`), ensuring that identity-related actions are recorded for compliance.


**Key Files:**
  - `/app/repos/org-20/mattermost_mattermost/files/README.md.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/access_control_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/agents.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/api.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/apitestlib_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/audit_logging.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/bot_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/brand_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_bookmark_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_category_test.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_local.go.enc`
  - `/app/repos/org-20/mattermost_mattermost/server/channels/api4/channel_test.go.enc`


---
*Exported from ModernPath on 2026-03-24*
