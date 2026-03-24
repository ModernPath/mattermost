# Data Models: files/api

**Tier:** module
**Angle:** data_models
**Target:** `files/api`

---

# Data Models: files/api

This module manages the data structures, schemas, and modular definitions for the Mattermost API documentation. It utilizes the OpenAPI v3 specification format, organized through YAML files and processed via Go and Node.js utility scripts.

## Overview

The data model for this module is centered around the **OpenAPI v3 Specification**. Rather than a traditional database-backed model, it defines entities, attributes, and relationships used to generate API reference materials. Data is persisted in modular YAML files and aggregated during the build process.

## Key Data Structures

### Internal Code Structures

#### `modelFunc` (Go Struct)
Defined in `api/server/main.go`, this structure is used during the AST (Abstract Syntax Tree) parsing process to map Go test functions to OpenAPI operations.
- **Fields**:
  - `File`: A reference to an `ast.File`.
  - `Func`: A reference to a specific `ast.FuncDecl` (function declaration).

#### `LockfileEntry` (JSON Object)
Defined in `api/package-lock.json`, representing a resolved dependency.
- **Attributes**:
  - `version`: Exact version string.
  - `integrity`: Subresource Integrity (SRI) hash.
  - `dependencies`: Map of transitive dependencies.

### OpenAPI Schema Components
The module defines data structures within YAML files that are later merged into a monolithic specification.

#### `tags` (YAML Array)
Defined in `api/playbooks/tags.yaml`.
- **Attributes**:
  - `name`: (String) The identifier for the tag.
  - `description`: (String) A brief explanation of the resource group.

#### `x-tagGroups` (YAML Array)
A vendor extension used to organize tags in documentation UIs.
- **Attributes**:
  - `name`: (String) The name of the group.
  - `tags`: (Array of Strings) List of tag names belonging to this group.

## Data Relationships

The module enforces a modular relationship between different parts of the API specification. These are managed by the `MergeDefinitions` and `MergeTags` utilities.

### Entity Relationship Diagram (OpenAPI Structure)

```mermaid
erDiagram
    SPECIFICATION ||--|{ TAG-GROUP : contains
    TAG-GROUP ||--|{ TAG : organizes
    SPECIFICATION ||--|{ COMPONENT : defines
    COMPONENT ||--o{ SCHEMA : includes
    COMPONENT ||--o{ RESPONSE : includes
    COMPONENT ||--o{ SECURITY-SCHEME : includes
    SPECIFICATION ||--|{ PATH : contains
```

- **Modular Components**: The system explicitly separates `schemas`, `responses`, and `securitySchemes` into distinct files before merging them into the `components` section of the final specification.
- **Resource Mapping**: New routes are related to specific resource files (e.g., channel-related data structures and paths are stored in `channels.yaml`).

## Data Validation Rules

Data integrity and adherence to the OpenAPI standard are enforced through configuration and scripts:

### Linting Constraints (`.spectral.yaml`)
The module extends the `@ibm-cloud/openapi-ruleset` with specific overrides:
- **Enforced**: `operation-operationId` (Every operation must have a unique ID).
- **Disabled**: `operation-tags`, `property-case-convention`, and `unused-tag`.

### Structural Constraints
- **Path Integrity**: The `MergeTags.run` function in `merge-tags.js` contains a specific constraint to ensure the `paths:` field in the output YAML does not contain a null value.
- **Injection Logic**: In `api/server/main.go`, code examples are only injected if a function named `ExampleClient4_[OperationID]` exists in the source code.
- **Argument Validation**: Build scripts (`merge-definitions.js`, `merge-tags.js`) validate that input file paths are provided and are not empty strings before processing data.

## Persistence and Storage

Data is persisted as static YAML files across the following directory structure:
- **`v4/source/definitions.yaml`**: Primary container for shared data schemas.
- **`v4/source/introduction.yaml`**: Contains tag definitions.
- **`playbooks/tags.yaml`**: Defines Playbook-specific tags and groups.
- **`playbooks/schemas.yaml`**: (Extracted/Merged) Contains Playbook-specific object schemas.

The final consolidated data model is written to `html/static/mattermost-openapi-v4.yaml` during the build process.

## Data Migration Patterns

The module implements an **Extraction and Merging** pattern rather than traditional database migrations:
1. **Extraction**: `extract.js` fetches a remote specification from GitHub and decomposes it into local `schemas.yaml`, `responses.yaml`, and `securitySchemes.yaml`.
2. **Merging**: `merge-definitions.js` and `merge-tags.js` use `Object.assign` and YAML stringification to reconstruct the modular files into a single artifact.


---

## Summary

# Data Models: files/api
