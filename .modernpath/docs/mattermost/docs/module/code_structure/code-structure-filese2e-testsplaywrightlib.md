# Code Structure: e2e-tests/playwright/lib

**Tier:** module
**Angle:** code_structure
**Target:** `e2e-tests/playwright/lib`

---

This document provides a technical overview of the code organization and architectural structure for the `@mattermost/playwright-lib` module, located in `e2e-tests/playwright/lib`.

## Module Overview
The module is a reusable end-to-end testing library built on Playwright. It is designed to provide standardized testing utilities, page objects, and configurations for Mattermost web, desktop, and plugin applications. It functions as a standalone NPM package that exports ES modules.

## Directory Structure
Based on the configuration files and build scripts, the module follows a standard TypeScript library structure:

| Path | Description |
| :--- | :--- |
| `src/` | **Source Directory**: Contains the TypeScript source code (referenced in `tsconfig.json` and `rollup.config.js`). |
| `src/index.ts` | **Library Entry Point**: The primary entry point for the bundled library. |
| `dist/` | **Distribution Directory**: The target folder for compiled ES modules and assets. |
| `package.json` | **Package Manifest**: Defines metadata, scripts, and dependencies. |
| `tsconfig.json` | **TypeScript Configuration**: Defines compiler options and path mappings. |
| `rollup.config.js` | **Build Configuration**: Manages the bundling process and external dependency exclusion. |
| `README.md` | **Documentation**: Provides usage examples and configuration details. |

## Build and Compilation Patterns
The module utilizes a dual-layered build process involving the TypeScript compiler (`tsc`) and Rollup.

### TypeScript Configuration (`tsconfig.json`)
- **Target**: ES2022 with strict mode enabled.
- **Module Resolution**: Set to `bundler`.
- **Path Aliasing**: Maps `@/*` to the `src` directory to simplify internal imports.
- **Output**: Directs compiled output to the `dist` directory.

### Bundling Strategy (`rollup.config.js`)
- **Format**: Outputs ES modules while preserving the original module structure.
- **Source Maps**: Enabled for debugging.
- **Plugins**: 
    - `@rollup/plugin-typescript`: Integrates TypeScript compilation into the bundle process.
    - `rollup-plugin-copy`: Manages static assets.
- **Externalization**: The configuration explicitly marks testing and utility libraries (e.g., `@playwright/test`, `dotenv`, `luxon`) as external to prevent them from being bundled into the library distribution.

### Build Scripts (`package.json`)
- `build`: Bundles the library using Rollup.
- `build-tsc`: Performs a standalone TypeScript compilation.
- `clean`: Removes build artifacts.

## Key Components and Responsibilities
Based on the `README.md` and `package.json`, the library is organized around several functional areas:

- **Page Objects**: Pre-built objects representing Mattermost UI components for standardized interaction.
- **Server Configuration Utilities**: Tools for managing server and cluster settings via environment variables.
- **Visual Testing Integration**: Built-in support for Percy regression testing.
- **Accessibility Testing**: Integration with `axe-core` and `@axe-core/playwright` for automated accessibility scanning.
- **Mattermost Integration**: Utilizes `@mattermost/client` for API interactions and `@mattermost/types` for shared type definitions.

## Dependency Architecture

### Internal Dependencies
The library depends on other Mattermost-specific packages:
- `@mattermost/client`
- `@mattermost/types`

### External Dependencies
The library integrates several third-party utilities for testing and environment management:

```mermaid
graph TD
    subgraph Core_Testing
        A[playwright/test]
        B[axe-core/playwright]
        C[percy/playwright]
    end

    subgraph Utilities
        D[dotenv]
        E[luxon]
        F[uuid]
        G[async-wait-until]
        H[deepmerge]
    end

    subgraph Build_Tools
        I[rollup]
        J[typescript]
    end

    Lib[@mattermost/playwright-lib] --> Core_Testing
    Lib --> Utilities
    Lib --> Build_Tools
```

## Code Patterns
- **Path Mapping**: Uses the `@/` prefix for internal source references as defined in `tsconfig.json`.
- **Environment-Driven Configuration**: Relies on environment variables for server, cluster, and feature-flag configurations (documented in `README.md`).
- **ES Module System**: Uses `type: "module"` in `package.json` and ES2022 targets for modern JavaScript compatibility.
- **Library Export Pattern**: Uses a central `index.ts` to expose the public API, ensuring consumers have a single point of entry.


---

## Summary

This document provides a technical overview of the code organization and architectural structure for the `@mattermost/playwright-lib` module, located in `e2e-tests/playwright/lib`.
