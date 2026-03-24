# Code Structure: server/enterprise

**Tier:** module
**Angle:** code_structure
**Target:** `server/enterprise`

---

# Code Structure Documentation: server/enterprise

## Overview
The `server/enterprise` module serves as a centralized initialization container for enterprise-level features within the server. Its primary structural role is to act as a build-gated bridge that wires up various enterprise sub-modules (such as LDAP, SAML, and Compliance) into the main application using Go's build constraints and side-effect imports.

## Directory Structure
The module consists of a flat directory containing documentation and Go source files designed for conditional compilation:

| File | Purpose |
| :--- | :--- |
| `README.md` | Documentation for build constraints, licensing terms, and contribution guidelines. |
| `placeholder.go` | Provides a minimal valid package declaration when build tags exclude other files. |
| `external_imports.go` | Centralized hub for triggering initialization of external enterprise sub-packages. |
| `local_imports.go` | Build-gated entry point for internal enterprise features like metrics and Elasticsearch. |

## Build Configuration & Tooling
The module heavily utilizes Go build tags to manage feature inclusion based on licensing tiers:

- **`enterprise`**: Required for compiling `external_imports.go` and `local_imports.go`.
- **`sourceavailable`**: An alternative tag that allows the compilation of `local_imports.go`.
- **Conditional Compilation Placeholder**: The `placeholder.go` file ensures that the `enterprise` package remains syntactically valid even if no enterprise build tags are provided during the build process.

## Code Patterns & Architectural Decisions

### Side-Effect Imports (Initialization-on-Import)
The module utilizes the "Side-effect Import" pattern (using blank identifiers `_`) in `external_imports.go` and `local_imports.go`. This pattern is used to:
1. Trigger the `init()` functions of sub-packages.
2. Register features, plugins, or API handlers without requiring explicit function calls from the core codebase.
3. Decouple the core server from specific enterprise implementations.

### Layering
This module acts as a registration layer. It does not contain business logic itself but functions as a configuration point that determines which enterprise modules are active in a specific build.

## Dependency Graph
The module acts as a consumer of numerous enterprise-specific sub-packages.

```mermaid
graph TD
    subgraph "server/enterprise"
        EI[external_imports.go]
        LI[local_imports.go]
        PH[placeholder.go]
    end

    subgraph "Internal Enterprise Sub-packages"
        EI --> |_| AM[enterprise/account_migration]
        EI --> |_| CL[enterprise/cluster]
        EI --> |_| CP[enterprise/compliance]
        EI --> |_| DR[enterprise/data_retention]
        EI --> |_| LD[enterprise/ldap]
        EI --> |_| SAML[enterprise/saml]
        EI --> |_| LC[enterprise/license]
        EI --> |_| ME[enterprise/message_export]
        LI --> |_| MT[enterprise/metrics]
        LI --> |_| ES[enterprise/elasticsearch]
        %% Note: Only a subset of the 22+ imports are shown for clarity
    end
```

## Key Components

### External Initialization Hub (`external_imports.go`)
This file is gated by the `//go:build enterprise` constraint. It imports 22 distinct enterprise sub-packages, including:
- **Authentication/SSO**: `ldap`, `saml`, `oauth/google`, `oauth/office365`, `oauth/openid`.
- **Compliance & Governance**: `compliance`, `data_retention`, `message_export`, `access_control`.
- **Infrastructure**: `cluster`, `cloud`, `push_proxy`, `ip_filtering`.

### Local Feature Gate (`local_imports.go`)
Gated by `//go:build enterprise || sourceavailable`. It specifically handles the initialization of:
- `github.com/mattermost/mattermost/server/v8/enterprise/metrics`
- `github.com/mattermost/mattermost/server/v8/enterprise/elasticsearch`

### Package Validity Maintenance (`placeholder.go`)
Contains only a package declaration. Its role is purely structural, preventing "no non-test Go files" errors during builds where enterprise tags are omitted.


---

## Summary

# Code Structure Documentation: server/enterprise
