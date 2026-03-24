# Code Structure: e2e-tests/playwright/docs/accessibility

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/docs/accessibility`

---

# Code Structure Documentation: `e2e-tests/playwright/docs/accessibility`

## Module Overview
This module acts as a **documentation entry point** for the E2E Testing subsystem. It defines the technical architecture, organizational standards, and code patterns for implementing accessibility tests using Playwright and axe-core. The module does not contain executable runtime code but establishes strict structural guidelines for test file organization, tagging, and tool usage to ensure WCAG 2.1 AA compliance.

## Directory Structure
The module consists entirely of Markdown documentation files located at `e2e-tests/playwright/docs/accessibility/`.

```text
e2e-tests/playwright/docs/accessibility/
├── index.md
├── automated_scan_testing.md
└── interaction_testing.md
```

### File Responsibilities
*   **`index.md`**: Serves as the root documentation defining the overall testing standards, folder organization requirements, and naming conventions for accessibility tests.
*   **`automated_scan_testing.md`**: Defines the technical strategy and code patterns for automated static analysis scans using `axe-core`.
*   **`interaction_testing.md`**: Provides technical reference patterns for validating dynamic behaviors (keyboard navigation, focus management, ARIA states) using Playwright.

## Code Organization & Naming Conventions

### Test File Organization
The documentation enforces a specific directory hierarchy for test implementation (referenced as an internal dependency):
*   **Location**: `specs/accessibility/`
*   **Hierarchy**: Organized by `product` → `page` → `component`.

### Tagging Conventions
*   **Required Tags**: All accessibility tests must include the `@accessibility` tag.
*   **Specific Tags**: Tests must include feature-specific tags in addition to the general accessibility tag.

### Architectural Patterns
*   **Documentation-Driven Development**: The codebase structure relies on these documentation files to define patterns before implementation.
*   **Snapshot-Based Testing**: The architecture utilizes ARIA snapshots as a core pattern for verifying UI states.
*   **Scope and Analyze**: Automated scans must be scoped to specific elements rather than utilizing broad, unscoped scans.

## Dependencies

### External Dependencies
The module explicitly defines the following external tools as required for the architecture:
*   **`Playwright`**: Used for browser automation, interaction simulation, and ARIA verification.
*   **`axe-core`**: Used for automated accessibility scanning and rule enforcement.

### Internal Dependencies
The documentation references the following internal structures as targets for the defined patterns:
*   **`specs/accessibility/`**: The directory where accessibility tests must be implemented.
*   **`specs/visual/`**: Referenced directory, likely for visual regression testing context.

## Structural Standards & Validation Rules

### Automated Scan Configuration
*   **Rule Sets**: Tests must utilize `axe-core`'s default rule set. Custom rule lists should not be maintained.
*   **Rule Disabling Criteria**: Accessibility rules may only be disabled in code under three specific conditions:
    1.  Known UI framework limitations.
    2.  Context-inappropriate rules.
    3.  Temporary workarounds (must be documented).

### Interaction Testing Requirements
*   **Focus Management**: Modals must implement focus trapping logic. Focus must be restored to the trigger element upon closing.
*   **Form Validation**: Errors must be programmatically associated with inputs using `aria-describedby` and `aria-invalid` attributes.
*   **Dynamic Content**: Updates must be announced via ARIA live regions (`polite` or `alert` roles).

### Compliance Constraints
*   **Color Contrast**: Normal text requires a 4.5:1 contrast ratio; large text requires 3:1.
*   **Touch Targets**: Minimum size requirement is 44x44px.

## Dependency Graph
The following diagram illustrates the relationships defined within this documentation module:

```mermaid
graph TD
    subgraph Documentation_Module
        A[index.md]
        B[automated_scan_testing.md]
        C[interaction_testing.md]
    end

    subgraph External_Tools
        D[Playwright]
        E[axe-core]
    end

    subgraph Internal_Structure
        F[specs/accessibility/]
        G[specs/visual/]
    end

    %% Relationships defined in documentation
    A --> D
    A --> E
    A --> F
    A --> G

    B --> D
    B --> E

    C --> D
```

## Build Configuration & Tooling
*   **Not determined from available code**: Specific build configuration files (e.g., `playwright.config.ts`) are not present in the provided file analysis data. The module defines the *standards* for using the tools rather than the tooling configuration itself.


---

## Summary

# Code Structure Documentation: `e2e-tests/playwright/docs/accessibility`
