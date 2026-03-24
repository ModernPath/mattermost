# AGENTS.md — Project Agent Configuration
> This file configures AI agent behavior across three domains:
> **Documentation**, **Spec-Driven Development**, and **Skills & Tools**.
> Each section is independent but they reference each other where needed.

---

# PART 1: Documentation Plan

The documentation plan defines a **3-tiered documentation structure** with
explicit cross-references between tiers. AI agents use this structure to
navigate from high-level architecture down to specific implementations and back.

## Documentation Location

**Project documentation root:** `.modernpath/docs/mattermost/`

| Resource | Path |
|----------|------|
| **Documentation index** | [docs/INDEX.md](.modernpath/docs/mattermost/docs/INDEX.md) |
| **Project overview** | [README.md](.modernpath/docs/mattermost/README.md) |
| **Tech stack** | [tech-stack.md](.modernpath/docs/mattermost/tech-stack.md) |
| **Capabilities** | [capabilities/INDEX.md](.modernpath/docs/mattermost/capabilities/INDEX.md) |
| **Capability → paths** | [capabilities/CROSS_REFERENCE.md](.modernpath/docs/mattermost/capabilities/CROSS_REFERENCE.md) |
| **Patterns** | [patterns/INDEX.md](.modernpath/docs/mattermost/patterns/INDEX.md) |
| **Subsystem definitions** | [subsystems/](.modernpath/docs/mattermost/subsystems/) |
| **Subsystem index** | [subsystems/INDEX.md](.modernpath/docs/mattermost/subsystems/INDEX.md) |
| **Glossary** | [GLOSSARY.md](.modernpath/docs/mattermost/GLOSSARY.md) |
| **Quick reference (repo map)** | [QUICK_REFERENCE.md](.modernpath/docs/mattermost/QUICK_REFERENCE.md) |
| **Documentation maintenance** | [DOCUMENTATION_MAINTENANCE.md](.modernpath/docs/mattermost/DOCUMENTATION_MAINTENANCE.md) |
| **ADRs (optional)** | [docs/architecture/adr/README.md](.modernpath/docs/mattermost/docs/architecture/adr/README.md) |

## Documentation Index

### Capabilities (`.modernpath/docs/mattermost/capabilities/`)

Cross-cutting features the platform provides:

| Document | Category | Summary |
|----------|----------|---------|
| [background-job-processing.md](capabilities/background-job-processing.md) | infrastructure | Async processing via Mattermost job scheduler (`server/channels/jobs`): migrations, cleanup, scheduled work |
| [caching.md](capabilities/caching.md) | infrastructure | Caching strategies for user profiles, sessions; invalidation across subsystems |
| [data-persistence.md](capabilities/data-persistence.md) | data | SQL database interactions for users, channels, teams, posts |
| [developer-tooling.md](capabilities/developer-tooling.md) | integration | OpenAPI build (`api/`), `mmgotool`, `mmctl`, maintenance scripts |
| [enterprise-search.md](capabilities/enterprise-search.md) | search | Elasticsearch/OpenSearch integration for indexing posts and files |
| [file-storage.md](capabilities/file-storage.md) | infrastructure | File uploads, storage, metadata retrieval for posts and attachments |
| [internationalization.md](capabilities/internationalization.md) | integration | i18n workflows; server/web translations and tooling |
| [notifications.md](capabilities/notifications.md) | infrastructure | Email, push (MHPNS/push proxy), in-app notification pipelines |
| [observability.md](capabilities/observability.md) | infrastructure | Metrics, telemetry, structured logging |
| [plugin-system.md](capabilities/plugin-system.md) | integration | Secure plugin API for config loading, command registration, extension |
| [realtime-messaging.md](capabilities/realtime-messaging.md) | infrastructure | WebSocket hubs, live events to web and mobile clients |
| [rest-api.md](capabilities/rest-api.md) | integration | HTTP endpoints for managing data and operations |
| [search.md](capabilities/search.md) | search | Search and filtering across API specs, Channels Core, Platform Services |
| [user-authentication.md](capabilities/user-authentication.md) | auth | Login, registration, session state, ABAC with CEL expressions |

### Patterns (`.modernpath/docs/mattermost/patterns/`)

Architectural and implementation patterns used across the codebase:

| Document | Category | Summary |
|----------|----------|---------|
| [data-persistence.md](patterns/data-persistence.md) | data | Store abstraction, RetryLayer for resilience, filestore, caching integration |
| [caching.md](patterns/caching.md) | infrastructure | Cache-Aside & Decorator pattern via centralized `platform/services/cache` |
| [caching-cache-aside.md](patterns/caching-cache-aside.md) | infrastructure | Cache-aside variant: cache misses trigger DB fetch and populate |
| [file-storage.md](patterns/file-storage.md) | infrastructure | Provider-agnostic BLOB layer with abstraction, retry, metadata, mocks |
| [enterprise-search.md](patterns/enterprise-search.md) | infrastructure | Full-text search offloaded to ES/OpenSearch with async indexing |
| [realtime-websocket-pattern.md](patterns/realtime-websocket-pattern.md) | infrastructure | Hub broadcast, `WebConn` lifecycle, websocket routing |
| [service-layer-pattern.md](patterns/service-layer-pattern.md) | infrastructure | Thick coordination layer between REST API (api4) and Store |
| [store-layering.md](patterns/store-layering.md) | data | Composed store: SQL, retry, cache, search layers |
| [user-authentication.md](patterns/user-authentication.md) | infrastructure | Centralized API routing with ABAC using CEL expressions |
| [plugin-pattern.md](patterns/plugin-pattern.md) | integration | Decoupled extensibility via hooks and restricted API surface |
| [plugin-system.md](patterns/plugin-system.md) | integration | Hooks & API model with lifecycle management for third-party integrations |
| [strategy-pattern.md](patterns/strategy-pattern.md) | integration | Interchangeable algorithms (search, storage, password hashers) behind interfaces |
| [test-double-mocking.md](patterns/test-double-mocking.md) | testing | Mock implementations in `store/storetest` for Store interface testing |
| [test-doubles-mock-stores.md](patterns/test-doubles-mock-stores.md) | testing | Mock store implementations for validating data integrity in isolation |

### Subsystems (`.modernpath/docs/mattermost/subsystems/`)

Major system components and their boundaries:

| Document | Layer | Summary |
|----------|-------|---------|
| [api-specifications.md](subsystems/api-specifications.md) | interface | REST API contracts, schemas, permissions, versioning, error responses |
| [channels-core.md](subsystems/channels-core.md) | application | Primary business logic for channels, users, teams, posts; API v4 handlers |
| [configuration.md](subsystems/configuration.md) | infrastructure | Server config load, env, migrations (`server/config`) |
| [data-access-layer.md](subsystems/data-access-layer.md) | persistence | SQL store implementations, search layers, caching, repository pattern, mocks |
| [e2e-testing.md](subsystems/e2e-testing.md) | testing | End-to-end test infrastructure and validation suites |
| [enterprise-features.md](subsystems/enterprise-features.md) | enterprise | Advanced search (ES/OpenSearch), compliance, export functionality |
| [job-scheduler.md](subsystems/job-scheduler.md) | application | Async workers for migrations, notifications, cleanup, exports |
| [mmctl-cli.md](subsystems/mmctl-cli.md) | tooling | `mmctl` CLI (`server/cmd/mmctl`) |
| [notifications.md](subsystems/notifications.md) | application | Email, push, notification hubs |
| [openapi-api-reference.md](subsystems/openapi-api-reference.md) | interface | Published OpenAPI YAML and build (`api/`) |
| [platform-services.md](subsystems/platform-services.md) | infrastructure | File storage, caching, search engines, telemetry, remote cluster mgmt |
| [public-model-plugin-sdk.md](subsystems/public-model-plugin-sdk.md) | integration | `server/public/model`, plugin API, shared contracts |
| [realtime-websockets.md](subsystems/realtime-websockets.md) | application | WebSocket hubs, `WebConn`, broadcast |
| [web-client.md](subsystems/web-client.md) | presentation | React/TypeScript webapp (`webapp/channels`, `webapp/platform`) |
| [other.md](subsystems/other.md) | shared | Shared types, utilities, and glue code |
| [INDEX.md](subsystems/INDEX.md) | — | Subsystem index and navigation |

### Architecture Docs (`.modernpath/docs/mattermost/docs/architecture/`)

Tier 1 system-wide documentation:

| Subdirectory | Content |
|--------------|---------|
| [overview/](docs/architecture/overview/) | High-level system design overview |
| [code_structure/](docs/architecture/code_structure/) | Directory layout and organization patterns |
| [data_models/](docs/architecture/data_models/) | Entity relationships and database schema |
| [interfaces/](docs/architecture/interfaces/) | Public API contracts and component boundaries |
| [use_cases/](docs/architecture/use_cases/) | Core user stories and functional flows |
| [adr/](docs/architecture/adr/) | Optional curated architecture decision records (human-written) |

### Subsystem Docs (`.modernpath/docs/mattermost/docs/subsystem/`)

Tier 2 per-subsystem analysis across 5 angles:

| Angle | Content |
|-------|---------|
| [overview/](docs/subsystem/overview/) | Subsystem purpose and boundaries |
| [code_structure/](docs/subsystem/code_structure/) | Code organization within each subsystem |
| [data_models/](docs/subsystem/data_models/) | Entity definitions per subsystem |
| [interfaces/](docs/subsystem/interfaces/) | Public APIs per subsystem |
| [use_cases/](docs/subsystem/use_cases/) | Subsystem-level workflows |

### Module Docs (`.modernpath/docs/mattermost/docs/module/`)

Tier 3 detailed module-level documentation across 5 angles (same structure as subsystem docs).

### Instructions (`.modernpath/docs/mattermost/docs/instructions/`)

Coding guidelines and conventions:

| Category | Content |
|----------|---------|
| [architecture/](docs/instructions/architecture/) | Modular monolith patterns, layered architecture, communication patterns, data flows |
| [patterns/](docs/instructions/patterns/) | File structure conventions and organization rules |
| [style/](docs/instructions/style/) | Formatting, Go test naming, mock patterns, TypeScript aggregation |
| [testing/](docs/instructions/testing/) | Testing methodology and conventions |
| [conventions/](docs/instructions/conventions/) | Language-specific conventions (YAML) |

## Tier Structure

```
┌───────────────────────────────────────────────────────────────────────────────┐
│  TIER 1 — Architecture & High-Level                                         │
│  Purpose, tech stack, system boundaries, data model                         │
│  Location: .modernpath/docs/mattermost/docs/architecture/                   │
│  Navigation: Tier 1 → Tier 2 (via subsystem references)                     │
├───────────────────────────────────────────────────────────────────────────────┤
│  TIER 2 — Subsystems                                                        │
│  Domain-specific subsystems, interfaces, data flow                          │
│  Location: .modernpath/docs/mattermost/docs/subsystem/                      │
│  Navigation: ↑ Tier 1 | ↓ Tier 3 | → Other subsystems                      │
├───────────────────────────────────────────────────────────────────────────────┤
│  TIER 3 — Modules & Code-Level                                              │
│  Implementation patterns, business rules, inline docs                       │
│  Location: .modernpath/docs/mattermost/docs/module/                         │
│  Navigation: ↑ Tier 2 | → Source code (@file refs)                          │
├───────────────────────────────────────────────────────────────────────────────┤
│  Instructions — Coding guidelines                                           │
│  Architecture patterns, conventions, style, testing                         │
│  Location: .modernpath/docs/mattermost/docs/instructions/                   │
└───────────────────────────────────────────────────────────────────────────────┘
```

Each tier **must** reference related documents in other tiers, enabling
navigation in both directions (drill-down and bubble-up).

---

## Tier 1: Architecture & High-Level Documentation

_Location:_ `.modernpath/docs/mattermost/docs/architecture/`
_Navigation:_ Tier 1 → Tier 2 (subsystem references) | → [INDEX.md](.modernpath/docs/mattermost/docs/INDEX.md)

Tier 1 provides the system-wide view. Every document here covers the **entire
system**, not individual subsystems.

### Required Documents

| # | Document | Path | Covers |
|---|----------|------|--------|
| 1 | Project Description | `README.md` (docs root) | Purpose, target users, key features, business domain |
| 2 | System Architecture | `docs/architecture/overview/` | Tech stack, folder structure, component map, deployment |
| 3 | Data Model | `docs/architecture/data_models/` | Core entities, schema overview, relationships |
| 4 | Code Structure | `docs/architecture/code_structure/` | Folder structure, module organization |
| 5 | Interfaces | `docs/architecture/interfaces/` | APIs, contracts, integrations |

### Optional Documents (add as project grows)

| # | Document | Path | Covers |
|---|----------|------|--------|
| 6 | Use Cases | `docs/architecture/use_cases/` | Feature inventory, use case documentation |

### Tier 1 Document Template

```markdown
# [Document Title]

<!-- @tier: 1 -->
<!-- @see-also: docs/subsystems/[relevant]/ -->

## Overview
[What this document covers and why it matters]

## [Main Content]
[Architecture diagrams, data model, API overview, etc.]

## Subsystem References
Navigate to Tier 2 for subsystem details:
- [Subsystem A](.modernpath/docs/mattermost/docs/subsystem/overview/) — [1-line description]
- [Subsystem B](.modernpath/docs/mattermost/subsystems/) — [1-line description]

## Related Documents
- **Tier 1:** [links to other Tier 1 docs in docs/architecture/]
- **Tier 2:** [links to docs/subsystem/ and subsystems/]
```

---

## Tier 2: Subsystem Documentation

_Location:_ `.modernpath/docs/mattermost/docs/subsystem/` and `.modernpath/docs/mattermost/subsystems/`
_Navigation:_ ↑ Tier 1 (docs/architecture/) | ↓ Tier 3 (docs/module/) | → Other subsystems

Each major subsystem gets its own folder with supporting docs.
Tier 2 documents describe **how a subsystem works** — its boundaries,
interfaces, data flow, and dependencies on other subsystems.

### Folder Structure

```
.modernpath/docs/mattermost/
├── subsystems/            # Subsystem definitions (channels-core, data-access-layer, etc.)
├── docs/subsystem/        # Subsystem docs by angle (overview, code_structure, data_models, etc.)
│   ├── overview/
│   ├── code_structure/
│   ├── data_models/
│   ├── interfaces/
│   └── use_cases/
└── docs/module/           # Tier 3: module-level docs
```

### Subsystem README Template

```markdown
# [Subsystem Name]

<!-- @tier: 2 -->
<!-- @parent: .modernpath/docs/mattermost/docs/architecture/overview/ -->
<!-- @modules: .modernpath/docs/mattermost/docs/module/ -->
<!-- @source: server/ -->

## Purpose
[What this subsystem does — 1-2 sentences]

## Key Files & Entry Points
| File | Purpose |
|------|---------|
| `server/[path]/main.go` | Main entry point |
| `server/[path]/api.go` | API definitions |
| `server/[path]/store.go` | Data access |

## Architecture
[How this subsystem is structured internally]

## Data Flow
```
Input → [Step 1] → [Step 2] → [Step 3] → Output
```
[Describe how data moves through the subsystem]

## Interfaces & Contracts
[Public APIs, exported functions, event contracts]

## Dependencies
- **Depends on:** [List other subsystems this one calls]
  - [Subsystem X](../subsystem-x/) — for authentication
  - [Subsystem Y](../subsystem-y/) — for data access
- **Depended on by:** [List subsystems that call this one]

## Module Index (Tier 3)
For implementation details, see:
- [Module A](modules/module-a.md) — [1-line description]
- [Module B](modules/module-b.md) — [1-line description]

## Related Documents
- **Tier 1:** [docs/architecture/overview/](../../architecture/overview/) — System overview
- **Tier 2:** [links to related subsystems in docs/subsystem/]
- **Tier 3:** [links to docs/module/]
- **Instructions:** [docs/instructions/](../../instructions/) — Coding guidelines
```

---

## Tier 3: Module & Code-Level Documentation

_Location:_ `.modernpath/docs/mattermost/docs/module/`
_Navigation:_ ↑ Tier 2 (docs/subsystem/) | → Source code (@file references)

Tier 3 documents describe **specific modules or components** within a subsystem.
They are the bridge between documentation and source code.

### Module Document Template

```markdown
# [Module Name]

<!-- @tier: 3 -->
<!-- @parent: .modernpath/docs/mattermost/docs/subsystem/ -->
<!-- @source: server/ -->

## Purpose
[What this module does — 1 sentence]

## Key Files
| File | Purpose | Complexity |
|------|---------|------------|
| `server/[path]/handler.go` | Request handling | Medium |
| `server/[path]/store.go` | Data access | Low |

## Business Rules
- [Rule 1: describe the business logic this module enforces]
- [Rule 2: configuration or settings that affect behavior]

## Data Lineage
[How data flows through this module — map inputs to outputs]
```
API field → validation → transformation → database column
```

## Dependencies
- **Internal:** [Other modules in same subsystem]
- **External:** [Modules in other subsystems, with Tier 2 links]

## Complex Functions
Document functions where behavior isn't obvious from reading the code:

### `functionName(params)` — @file server/[path]/file.go:42
**Purpose:** [What it does]
**Implicit behavior:** [Side effects, assumptions, gotchas]
**Called by:** [What invokes this function]

## Configuration
| Setting | Effect | Default |
|---------|--------|---------|
| `FEATURE_FLAG_X` | Enables [behavior] | `false` |

## Related Documents
- **Tier 2:** [docs/subsystem/](../) — Subsystem overview
- **Tier 1:** [docs/architecture/](../../architecture/) — System architecture
- **Instructions:** [docs/instructions/](../../instructions/) — Coding patterns
```

---

## Documentation Navigation

AI agents navigate documentation using **two complementary strategies**.
Always use both together when planning or implementing.

### Strategy 1: Top-Down (Architecture-Level)

Navigate from system overview down to specific code:

```
Tier 1: .modernpath/docs/mattermost/docs/architecture/overview/  → System overview
  ↓
Tier 2: .modernpath/docs/mattermost/docs/subsystem/             → Subsystem details
  ↓
Tier 3: .modernpath/docs/mattermost/docs/module/                → Module specifics
  ↓
Code:   server/                                                  → Source files
```

**Use when:** Understanding structure, planning architectural changes, onboarding.

### Strategy 2: Feature-Wise (Use-Case Driven)

Navigate from a feature/use case to its implementation:

```
.modernpath/docs/mattermost/docs/INDEX.md                       → Find the feature area
  ↓
.modernpath/specs/features/<feature>.md                          → Read the spec (ACs, files)
  ↓
.modernpath/docs/mattermost/docs/subsystem/                     → Understand affected subsystems
  ↓
.modernpath/docs/mattermost/docs/module/                        → Module implementation details
  ↓
server/                                                          → Source code
```

**Use when:** Implementing features, fixing bugs, tracing end-to-end flows.

### Navigation Rules

1. **Start with [INDEX.md](.modernpath/docs/mattermost/docs/INDEX.md)** — understand what's documented, what's missing
2. **Use both strategies together** — feature context + architecture context
3. **Follow cross-tier references** — every doc links up and down the tiers
4. **Follow @file references** — docs link to specific source files
5. **Update docs when code changes** — documentation is a living artifact
6. **Only work within documented subsystems** — if a subsystem isn't documented, list it but do not explore further

---

# PART 2: Spec-Driven Development

The spec-driven workflow follows a 4-step process:
**Document → Spec → Develop → Audit**

This section defines each workflow independently. They chain together but can
also be used standalone.

### Project Stack (Mattermost)

| Layer | Technology |
|-------|------------|
| Backend | Go (Gorilla Mux) |
| Frontend | React, TypeScript, JavaScript |
| Database | PostgreSQL (via sqlx and Squirrel), Redis |
| Search | Elasticsearch, OpenSearch |
| Messaging | WebSockets |
| AI/ML | Anthropic, OpenAI, Azure AI, AWS Bedrock, Mistral, Cohere |
| Testing | Go testing, Playwright, Cypress |
| Monitoring | Sentry, Prometheus, Telemetry service |
| Source | `server/` (backend), `webapp/` (frontend) |

## Workflow: research

**Goal:** Understand a task thoroughly before planning.

**Steps:**
1. **Gather Context:**
   - Navigate documentation using **both strategies** (top-down + feature-wise)
   - Start at Tier 1 for high-level context
   - Dive to Tier 2 for affected subsystem details
   - Check Tier 3 for module implementation patterns
   - Search codebase for existing code patterns
   - Search web for external API/library documentation
2. **Identify Scope:**
   - Which subsystems are affected?
   - What business rules apply?
   - What configuration controls the behavior?
   - What cross-subsystem dependencies exist?
3. **Analyze & Plan:**
   - Synthesize information from all documentation tiers
   - Outline what needs to be done
   - Identify missing information
4. **Present Findings:**
   - State the analysis, plan, and referenced documentation
   - Ask clarifying questions if needed

---

## Workflow: document

**Goal:** Scan the filesystem against the documentation plan and update documentation.

**Steps:**
1. **Read Documentation Index:**
   - Read `.modernpath/docs/mattermost/docs/INDEX.md` to understand what exists and what's missing
   - Note the status of each entry (Done, In Progress, Not Started, Outdated)
   - Identify the generation order and priorities
2. **Scan Filesystem:**
   - Recursively scan `server/` and `webapp/` (routes, domain, stores, components, etc.)
   - For each file: identify exports, types, functions, public APIs
   - Map import/dependency relationships between modules
   - Compare discovered modules against the documentation:
     - **Undocumented:** Source code exists, no corresponding docs
     - **Outdated:** Docs exist but don't match current code structure
     - **Orphaned:** Docs reference files that no longer exist
     - **Complete:** Docs exist and match current code
3. **Generate / Update Documentation:**
   - Follow the tier structure and templates from PART 1
   - **Tier 1 first** — architecture, data model, development guide
   - **Tier 2 next** — subsystem READMEs for each major area
   - **Tier 3 last** — module docs for complex or critical modules
   - Every document must include cross-tier references (up, down, sideways)
   - Use `@file` references to link docs to specific source files
4. **Update Documentation Index:**
   - Update `.modernpath/docs/mattermost/docs/INDEX.md` with new statuses and dates
   - Add newly discovered modules that need documentation
   - Remove entries for deleted source files

**Output:**

```markdown
## Documentation Scan Report
| Area | Tier | Status Before | Status After | Path |
|------|------|---------------|--------------|------|
| [module] | T1/T2/T3 | Not Started | Done | docs/... |

## Summary
- Documented: [X] modules
- Undocumented remaining: [Y] modules
- Outdated: [Z] documents
- Coverage: [X/(X+Y)]% of source modules have documentation
```

---

## Workflow: spec

**Goal:** Create a specification before implementation.

**When Required:** New features, major refactorings, API changes, architectural changes, multi-subsystem changes.
**When Optional:** Bug fixes, minor refactorings, documentation updates, config changes, single-file changes.

**Steps:**
1. **Study Documentation (Grounding):**
   - Read relevant docs from all 3 tiers using both navigation strategies
   - Understand existing patterns, business rules, and data flow
   - Ground the spec in documentation — reference actual files and patterns
2. **Create Spec:** `specs/features/<feature-name>.md` or `.modernpath/specs/features/<feature-name>.md`

### Spec Template

```markdown
# Feature: [Name]

## Overview
- **Status:** Draft | Review | Approved | In Progress | Done
- **Created:** [Date]
- **Affected Subsystems:** [List — with links to Tier 2 docs]

## Problem Statement
[What problem does this solve? Why is it needed?]

## Current Behavior
[What the system does now — reference Tier 2/3 docs]

## Proposed Change
[What it should do after implementation]

## Acceptance Criteria

### AC1: [Descriptive name]
**Given** [precondition — system state before]
**When** [action — what the user/system does]
**Then** [expected result — observable outcome]

### AC2: [Descriptive name]
**Given** [precondition]
**When** [action]
**Then** [result]

## Files to Modify

| File | Change Description |
|------|--------------------|
| `server/[path]/file.go` | [What changes and why] |

## Risk Assessment
- **What could break:** [List affected subsystems]
- **Rollback plan:** [How to undo]
- **Dependencies:** [External services, other teams]

## Testing Strategy (MANDATORY — must be comprehensive)

### Unit Tests
For each function/component, define specific test cases:
| Function | Test Case | Given | When | Then | Mocks |
|----------|-----------|-------|------|------|-------|
| `functionA` | happy path | [setup] | [action] | [result] | [deps] |
| `functionA` | edge case | [setup] | [action] | [result] | [deps] |
| `functionA` | error | [setup] | [action] | [error] | [deps] |

### Integration Tests
| Scenario | Target | Input | Expected Output |
|----------|--------|-------|-----------------|
| [happy path] | API endpoint or store | [params] | [data shape] |
| [error case] | Store / DB | [invalid input] | [error or empty] |

### E2E Tests (if applicable)
User flow scenarios from start to finish:
| User Journey | Steps | Expected Outcome |
|-------------|-------|-----------------|
| [happy path] | 1. ... 2. ... 3. ... | [result] |
| [error flow] | 1. ... 2. ... | [error handled] |

### Coverage Target
- Minimum: [X]% (e.g., 80%)
- Critical paths: 100%

### Test Data
- Fixtures: [describe test data needed]
- Mocks: [list external dependencies to mock]

## Related Documentation (MANDATORY)
- **Tier 1:** [Link to architecture/data model docs]
- **Tier 2:** [Link to subsystem docs]
- **Tier 3:** [Link to module docs]
- **Patterns:** [Link to relevant patterns]
```

### Spec Readiness Checklist
- [ ] Every AC has Given/When/Then format
- [ ] Files to modify are listed with specific changes
- [ ] Risk assessment identifies what could break
- [ ] Testing strategy is comprehensive (unit + integration + E2E)
- [ ] Every functional requirement has corresponding test case(s)
- [ ] Every user story has corresponding E2E scenario(s)
- [ ] Error conditions and edge cases are covered in tests
- [ ] Coverage target is defined
- [ ] Related Documentation links all 3 tiers
- [ ] Spec is grounded in existing docs (not invented from scratch)

**Validation:** If the testing strategy is incomplete (missing test cases for requirements, no edge cases, no coverage target), the spec is NOT ready for approval. Complete the testing strategy before proceeding.

---

## Workflow: tdd

**Goal:** Implement a feature using Test-Driven Development — Red → Green → Refactor.

**When to Use:** New features with clear requirements, business logic, API endpoints, utility functions, bug fixes (write test that reproduces bug first).

**Prerequisites:** A spec with comprehensive Testing Strategy section (run `spec` workflow first).

### TDD Principles
- **Red:** Write a failing test first (test what doesn't exist yet)
- **Green:** Write minimal code to make the test pass (simplest implementation)
- **Refactor:** Improve code quality while keeping all tests passing
- **Iterate:** Repeat for each requirement until feature is complete

### Steps

**1. Preparation:**
- Read the specification file (`.modernpath/specs/features/<feature-name>.md` or `specs/features/<feature-name>.md`)
- Extract all functional requirements and acceptance criteria
- Review the Testing Strategy section — this is your roadmap
- Prioritize: start with core logic, then edge cases, then integrations

**2. TDD Cycle — for EACH requirement:**

```
Phase 1: RED (Write Failing Test)
├── Pick the next unimplemented requirement from spec
├── Write a test that describes the desired behavior
│   ├── Test name describes the requirement
│   ├── Given: set up test data and mocks
│   ├── When: call the function/method that doesn't exist yet
│   └── Then: define expected outcome
├── Write ONLY the test — NO implementation code
└── Run test → confirm it FAILS for the right reason

Phase 2: GREEN (Make Test Pass)
├── Write the SIMPLEST code that makes the test pass
├── Implement ONLY what's needed for THIS test
├── Do not over-engineer or optimize
├── Run test → confirm it PASSES
└── Run ALL tests → confirm no regressions

Phase 3: REFACTOR (Improve Code)
├── Review implementation for improvements:
│   ├── Remove duplication (DRY)
│   ├── Improve naming
│   ├── Extract reusable functions
│   └── Improve readability
├── Run ALL tests after EACH refactoring
└── CRITICAL: Tests must stay green throughout
```

**3. Edge Cases & Error Conditions:**
After core functionality works, repeat TDD cycle for:
- Invalid inputs (null, empty, wrong type)
- Boundary conditions (min/max values, empty arrays)
- Error scenarios (network failures, database errors)
- Each edge case: RED → GREEN → REFACTOR

**4. Integration Tests (if applicable):**
Once unit tests pass, apply same TDD cycle for integration:
- RED: Write integration test that fails
- GREEN: Wire up components to make it pass
- REFACTOR: Improve integration code

**5. E2E Tests (if applicable):**
Once integration works, apply TDD cycle for user flows:
- RED: Write E2E test for complete user journey
- GREEN: Complete implementation to make flow work
- REFACTOR: Improve UX/code

**6. Continuous Validation:**
- Run full test suite frequently
- Check test coverage against spec's target
- If coverage below target, identify untested paths and write tests

**7. Verify Against Spec:**
- Review every requirement in the spec — does it have tests?
- Review every AC — is it met?
- All tests pass? Coverage target met?

**8. Final Refactoring Pass:**
- Review ALL implementation code for final improvements
- Run full test suite after each change
- All tests must remain green

### TDD Best Practices
- **Baby steps:** Smallest possible test, then smallest code to pass it
- **Test first, always:** Never write implementation before writing the test
- **One test at a time:** Focus on one test before writing the next
- **Refactor fearlessly:** With tests as safety net, refactor aggressively
- **Keep tests fast:** Unit tests should run in milliseconds
- **Meaningful names:** Test names should describe what they verify
- **Test behavior, not implementation:** Test what code does, not how
- **No skipping RED:** Always verify the test actually fails first

### TDD Progress Tracking
Track requirement status: `❌ No test → 🔴 RED → 🟢 GREEN → ✅ Refactored`

---

## Workflow: develop

**Goal:** Implement code following the spec and project patterns.

**Steps:**
1. **Check for Spec:** If complex task, read `specs/features/<name>.md` or `.modernpath/specs/features/<name>.md`. If none exists, ask whether to create one first.
2. **Research Patterns:** Navigate Tier 2 and Tier 3 docs in `.modernpath/docs/mattermost/`. Read [docs/instructions/](.modernpath/docs/mattermost/docs/instructions/) for conventions.
3. **Implement:** Follow layered architecture (API → Service → Store). Match existing code style. Update only files listed in the spec.
4. **TDD:** Use acceptance criteria from spec as test cases. Run `tdd` workflow.
5. **Update Docs:** Update affected Tier 2/3 docs. Mark spec status as "In Progress" → "Done".

---

## Workflow: review

**Goal:** Comprehensive multi-pass review of an implementation against its specification, including security, architecture, performance, and testing audits.

**When to Use:** After feature implementation is complete, before marking as production-ready, or when reviewing changes for correctness.

### Steps

**1. Preparation:**
- Identify the specification file (`specs/features/<feature-name>.md` or `.modernpath/specs/features/<feature-name>.md`)
- Read the complete specification
- Identify all files created/modified for this feature
- Read all implementation files
- Locate test files

**2. Spec Compliance Audit:**

a. **Requirements Verification:**
For each functional requirement in the spec:
- ✅ Fully implemented and working
- ⚠️ Partially implemented or has limitations
- ❌ Not implemented
Document evidence (file names, line numbers, test results).

b. **Acceptance Criteria:**
For each AC in spec, mark as met ✅ or unmet ❌.
Calculate: X/Y acceptance criteria met.

c. **Files Verification:**
Compare "Files to Modify" in spec vs actual files changed.
Document any missing or unexpected files.

d. **API Contract Verification (if applicable):**
For API endpoints specified, verify implementation exists.
Check request/response shapes match spec.

**3. Test Coverage Audit:**

| Category | Spec Requires | Actually Written | Coverage |
|----------|--------------|-----------------|----------|
| Unit tests | [count] | [count] | [X]% |
| Integration tests | [count] | [count] | [X]% |
| E2E tests | [count] | [count] | [X]% |

- Compare spec's test cases vs implemented tests
- **List missing tests explicitly**
- Identify: tests specified but not written

**4. Security Audit:**

a. **Input Validation:**
- All user inputs validated?
- SQL injection vulnerabilities (raw queries, string concatenation)?
- XSS vulnerabilities (innerHTML, dangerouslySetInnerHTML, eval)?

b. **Authentication & Authorization:**
- Auth mechanisms correct?
- Hardcoded credentials?
- API endpoints properly protected?

c. **Data Protection:**
- Secrets in code (API keys, passwords, tokens)?
- Sensitive data in logs?
- Environment variables used for secrets?

**5. Architecture Audit:**

a. **Code Organization:**
- Separation of concerns (API, service, store)?
- Circular dependencies?
- Code smells (God classes, duplicated code)?

b. **Design Patterns:**
- Consistent with project architecture (.modernpath/docs/mattermost/docs/architecture/overview/)?
- Patterns applied correctly?

c. **Data Flow:**
- Trace data flow end-to-end
- Error propagation correct?

d. **Scalability:**
- N+1 query problems?
- Pagination implemented?
- Memory leaks (unclosed connections, goroutine leaks)?
- Algorithmic complexity acceptable?

**6. Performance Audit:**

- Database query efficiency (PostgreSQL, Squirrel)
- API endpoint response times
- Caching opportunities (Redis, in-memory cache)
- WebSocket message handling
- Unnecessary re-renders (React frontend)

### Output Format

```markdown
## Review Report: [Feature Name]

### Executive Summary
- Spec compliance: [X]%
- Test coverage: [X]% (target: [Y]%)
- Security issues: [X] critical, [Y] high, [Z] medium
- Production ready: Yes / No / Partial

### Spec Compliance
| # | Requirement | Status | Evidence |
|---|-------------|--------|----------|
| FR-1 | [desc] | ✅/⚠️/❌ | [file:line] |

### Security Findings
| # | Severity | File:Line | Issue | Recommendation |
|---|----------|-----------|-------|----------------|

### Architecture Findings
| # | Severity | File:Line | Issue | Recommendation |
|---|----------|-----------|-------|----------------|

### Performance Findings
| # | Severity | File:Line | Issue | Recommendation |
|---|----------|-----------|-------|----------------|

### Missing Tests
[List of tests specified but not written]

### Verdict: APPROVE | REQUEST CHANGES | BLOCK
[1-2 sentence recommendation for what to do next]
```

### Review Principles
- **Be honest:** Don't claim 100% if it's 78%. Identify real gaps.
- **Be specific:** Cite line numbers, file names, test names.
- **Be constructive:** For each issue, suggest a fix.
- **Be thorough:** Check everything the spec requires.
- **Be practical:** Distinguish "must fix before production" vs "nice to have later".

---

## Workflow: fix

**Goal:** Diagnose and resolve errors systematically.

**Steps:**
1. **Gather Context** — check `docs/learnings.md`, affected Tier 2/3 docs in `.modernpath/docs/mattermost/`, error messages
2. **Hypothesize** — identify 1-2 likely causes
3. **Validate** — add temporary logging, run tests
4. **Fix** — smallest change that resolves the issue
5. **Verify** — all tests pass, no regressions
6. **Document** — record solution in `docs/learnings.md`

Do not loop more than 3 times without asking for help.

---

## Workflow: audit

**Goal:** Post-implementation audit — verify completeness, then run `review` for depth.

**When to Use:** After a feature is "done" — before merging or marking complete.
Unlike `review` (which can run during development), `audit` is the **final gate**.

**Steps:**
1. **Completeness Check:**
   - Read the spec (`specs/features/<feature-name>.md` or `.modernpath/specs/features/<feature-name>.md`)
   - Verify every acceptance criterion is met (✅ / ❌)
   - Verify every file listed in spec was created/modified
   - Verify documentation was updated (Tier 2/3 docs in `.modernpath/docs/mattermost/`)
   - Verify spec status is updated to "Done"
2. **Run Review:**
   - Execute the `review` workflow (above) for full multi-pass audit
   - This covers: spec compliance, tests, security, architecture, performance
3. **Documentation Audit:**
   - Run `document` workflow in scan-only mode
   - Verify new code has corresponding documentation
   - Verify cross-tier references are intact
4. **Final Test Run:**
   - Run complete test suite
   - Verify coverage meets spec target
   - No skipped or TODO tests
5. **Produce Audit Summary:**

```markdown
## Audit Summary: [Feature Name]

### Completeness
- Acceptance criteria: [X/Y] met
- Files: [all present / missing: ...]
- Docs updated: Yes / No
- Spec status: Done / Not updated

### Review Results
[Link to or embed review report]

### Verdict: PASS | FAIL | REQUIRES ADJUSTMENT
[What must be fixed before this can ship]
```

**Max retries:** If audit fails, fix issues and re-audit. Maximum 3 cycles before escalating to human review.

---

## Request Processing Steps

For every user request:

1. **Read the request** — identify goal, affected subsystems, complexity
2. **Navigate documentation** — use both strategies (top-down + feature-wise), consult all 3 tiers
3. **Determine complexity:**
   - **Complex** (new feature, refactor, multi-file) → run `spec` workflow first
   - **Simple** (bug fix, config, single-file) → proceed to `develop` directly
4. **Present analysis:**
   ```
   Request type: [type]
   Complexity: [Complex | Simple]
   Spec required: [Yes | No]
   Workflow: [spec → develop → tdd | develop → tdd | fix | research]
   Affected subsystems: [list with Tier 2 doc links]
   Documentation refs: [Tier 1, 2, 3 docs consulted]
   ```
5. **Execute workflow** — follow the appropriate workflow steps
6. **Record & audit** — update docs, log changes, audit if spec existed

---

# PART 3: Skills & Tools

Register CLI tools, define sub-agents, and configure verification hooks.
This section makes custom tools **discoverable and usable** by AI agents.

## Skills

Each skill is documented in `skills/<name>/SKILL.md` with command, options, requirements, and examples.
Tools live in `tools/` and are invoked via `npx tsx tools/<name>.ts`.

### Skill Inventory

| Skill | Command | Description |
|-------|---------|-------------|
| [google-search](skills/google-search/SKILL.md) | `npx tsx tools/google-search.ts -q <query>` | Real-time Google Search via Gemini with search grounding. Returns answers with source URLs. |
| [nano-banana](skills/nano-banana/SKILL.md) | `npx tsx tools/nano-banana.ts <generate\|edit\|compose>` | Image generation and editing with Gemini. Text-to-image, edit, compose. Models: gemini-3.1-flash-image-preview, gemini-2.5-flash-image, gemini-3-pro-image-preview. |
| [veo](skills/veo/SKILL.md) | `npx tsx tools/veo.ts generate` | Video generation with Google Veo 3.1 Fast. Text-to-video and image-to-video. 4–8 second videos, 720p/1080p. |

---

## Sub-Agent Definitions

Define specialized agents with non-overlapping responsibilities.

### Agent Template

```markdown
### [Agent Name]
**Role:** [1 sentence — what this agent does]
**Tools:** [List of tools from tools/ this agent can use]

**Process:**
1. [Step]
2. [Step]
3. [Step]

**Can:** [Permitted actions]
**Cannot:** [Forbidden actions — prevents overlap with other agents]

**Output Format:**
[Define structured output this agent produces]
```

### Principles
- **Single Responsibility:** Each agent has ONE job, no overlap
- **Tools Bridge:** Agents use tools from `tools/` (above) to perform operations
- **Constraints Prevent Drift:** "Cannot" is as important as "Can"
- **Structured Output:** Every agent produces a defined format
- **Chain Results:** Each agent's output feeds the next agent's input

---

## Hooks & Verification

Hooks are quality gates that run at defined points in the pipeline.

| Hook | When | Purpose |
|------|------|---------|
| **PreToolUse** | Before a tool executes | Approve dangerous operations |
| **PostToolUse** | After a tool completes | Validate output format and quality |
| **Stop** | Agent marks task complete | Final verification before "done" |

### Hook Configuration Template

```markdown
## Hooks

### PreToolUse
- Require approval for: [list dangerous operations]
- Block: operations outside the agent's "Can" list

### PostToolUse
- Validate: output matches agent's defined format
- Check: all required sections present
- Log: action for audit trail

### Stop (Completion Gate)
- Verify: [acceptance criteria met / coverage threshold / all agents ran]
- Max retries: [N] cycles before escalating to human
```

---

## Learnings

> Check this section FIRST when encountering errors. Add solutions here
> so the same problem is never debugged twice.

### Entry Template

```markdown
### [Short description]
**Context:** [When/where this occurs]
**Symptom:** [What you see]
**Root cause:** [Why it happens]
**Solution:** [How to fix]
**Prevention:** [How to avoid in future]
```
