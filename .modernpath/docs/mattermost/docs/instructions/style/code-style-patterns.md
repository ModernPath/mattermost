# Code Style Patterns

**Tier:** instructions
**Angle:** style


---

Based on the provided file descriptions and metadata, the following code style patterns are observed:

### 1. Formatting
No clear pattern observed (source code content not provided).

### 2. Documentation Style
*   **External Documentation:** Markdown (`.md`) is used extensively for non-code documentation, including security policies (`SECURITY.md`), changelog redirects (`CHANGELOG.md`), and technical usage guides (`README.md`).
*   **Technical Guides:** Detailed documentation is maintained for specific testing workflows, such as automated accessibility scanning, within the `docs` directory of the relevant toolset.

### 3. Function Design
*   **Go Test Naming:** Test functions follow the standard Go convention of prefixing with `Test` followed by the component name (e.g., `TestAutoTranslationStore`).
*   **Mock Factory Pattern:** Mock objects in Go use a factory function pattern named `New[InterfaceName]` (e.g., `NewClusterMessageHandler`).
*   **Mock Method Implementation:** Mocks implement interface methods directly (e.g., `Execute`).

### 4. Module/Class Design
*   **E2E Framework Segregation:** End-to-end tests are organized into top-level directories based on the framework used (e.g., `e2e-tests/cypress` and `e2e-tests/playwright`).
*   **Mock Organization:** Generated mocks are co-located within a `mocks` subdirectory relative to the interface they represent (e.g., `einterfaces/mocks`).
*   **TypeScript API Aggregation:** TypeScript libraries use a central `index.ts` file to aggregate and re-export the public API, providing a single entry point for consumers.
*   **Automated Mock Configuration:** Mock generation is managed via configuration files (`.mockery.yaml`) located within the service directory they support.

### 5. API Design
No clear pattern observed.


---

## Summary

Code style and formatting patterns for Mattermost Mattermost
