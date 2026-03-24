# User Authentication

**Category:** auth

Manages user login, registration, session state, and access control throughout the application.

## Implementations

### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** golden

The **User Authentication (auth)** capability within the **Channels Core** subsystem is implemented through a centralized API routing architecture combined with a flexible Attribute-Based Access Control (ABAC) system. The implementation focuses on securing RESTful endpoints while providing granular permission management.

### Implementation Approach
Mattermost utilizes a structured API v4 framework where all authentication and authorization logic is integrated into the request lifecycle. The subsystem employs a policy-driven approach to access control, moving beyond simple role-based checks to a more dynamic model. This involves defining policies that are evaluated using the **Common Expression Language (CEL)**, allowing the system to validate complex access requirements (e.g., checking user attributes against resource properties) before fulfilling API requests.

### Key Files
- **`server/channels/api4/api.go`**: Acts as the central registry, initializing the URL routing structure for all v4 endpoints and ensuring that authentication middleware is applied across the resource tree.
- **`server/channels/api4/access_control.go`**: Implements the core ABAC logic. It manages the lifecycle of access policies (`createAccessControlPolicy`) and provides the mechanisms to validate CEL expressions for fine-grained access control.
- **`server/channels/api4/access_control_local.go`**: Handles internal/local routing for access control policies, allowing the system to manage permissions via local sockets or internal processes without exposing them to the public network.
- **`server/channels/api4/apitestlib.go`**: Provides the testing infrastructure (`setupTestHelper`) necessary to simulate authenticated sessions, manage licenses, and verify that access control logic behaves correctly across different environment configurations.

### Notable Aspects
A key design choice is the integration of **CEL** for access expressions, which provides a safe, fast, and portable way to evaluate logic without the security risks of arbitrary code execution. Additionally, the subsystem treats **Bot Accounts** (`api4/bot.go`) as first-class citizens in the auth ecosystem, giving them distinct lifecycle management while subjecting them to the same rigorous access control policies as standard users. The inclusion of **Audit Logging** (`api4/audit_logging.go`) specifically for security certificates further ensures that changes to the authentication landscape are tracked and verifiable.

**Key Files:**
  - `server/channels/web/context.go`


---
*Exported from ModernPath on 2026-03-24*
