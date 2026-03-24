# Data Models: files

**Tier:** module
**Angle:** data_models
**Target:** `files`

---

# Data Models Documentation: `files`

## Overview
Based on the provided file analysis, the `files` module primarily consists of documentation and utility scripts. From a data structures and schemas perspective, this module defines a JSON-based lock file format for managing external agent skill dependencies and documents a configuration structure for the Mattermost AI plugin.

**Note:** No database schemas, migration files, ORM entity definitions, or explicit database table structures were identified in the provided code analysis.

## Data Structures

### 1. Agent Skills Lock File
**File:** `files/skills-lock.json`

This file implements a lock file pattern used for reproducible builds and dependency management within the agent skills system.

| Structure Name | Type | Description |
| :--- | :--- | :--- |
| **skills-lock root object** | Map | The root structure containing the version and the skills configuration. |
| **skills object** | Map | A container for all tracked agent skills. |
| **agent-browser configuration** | Map | Specific configuration for the `agent-browser` skill. It includes attributes for `source`, `sourceType`, and `computedHash`. |

### 2. AI Plugin Configuration
**File:** `files/AGENTS.CLOUD.md`

This structure is defined in documentation as the required configuration format for the `mattermost-ai` plugin.

| Structure Name | Type | Description |
| :--- | :--- | :--- |
| **Plugin configuration structure** | Map | A nested configuration object for the `mattermost-ai` plugin. It contains `services` and `bots` arrays. |

## Data Validation & Constraints

The following validation rules and constraints are explicitly defined in the documentation (`files/AGENTS.CLOUD.md`) regarding the plugin configuration data:

*   **Configuration Type Constraint:** The `config` field under the `mattermost-ai` plugin must be a JSON object, not a JSON string.
*   **Service Type Constraint:** Supported AI service types are strictly limited to the following values:
    *   `openai`
    *   `openaicompatible`
    *   `azure`
    *   `anthropic`
    *   `asage`
    *   `cohere`
    *   `bedrock`
    *   `mistral`

## Persistence & Integrity

### Dependency Integrity Verification
**File:** `files/skills-lock.json`

The module utilizes a specific persistence pattern for dependency tracking:
*   **Mechanism:** SHA-256 Hashing.
*   **Purpose:** To verify the integrity of the downloaded `agent-browser` skill component sourced from Vercel Labs' GitHub repository.
*   **Pattern:** Lock File Pattern (ensures version and hash consistency for reproducible builds).

### Localization Data Constraint
**File:** `files/AGENTS.CLOUD.md`

*   **Rule:** Localization changes must only be made to `en.json` files. Changes to other localization files are not permitted (implied data governance rule).

## Missing Information

The following data model elements were **not** found in the provided file analysis data:
*   Database table definitions (SQL).
*   Entity-Relationship diagrams (ERD).
*   ORM schemas (e.g., Ecto, Sequelize, Hibernate).
*   API request/response schemas (JSON Schema).
*   Data migration scripts.
*   Caching layer schemas.


---

## Summary

# Data Models Documentation: `files`
