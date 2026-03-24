# Interfaces: files

**Tier:** module
**Angle:** interfaces
**Target:** `files`

---

# Interfaces Documentation: `files`

## Overview
The `files` module serves as a configuration and documentation hub for the Mattermost platform. From an interfaces perspective, this module defines external dependency integrations (specifically for AI agents and browser skills), configuration protocols for the AI plugin, and references specific API behaviors regarding user administration. It does not contain router or controller code defining REST endpoints, but it documents specific API interactions and external service configurations required for the system's operation.

## REST API Endpoints
The following API endpoint behavior is explicitly documented within the module configuration guides:

### `/api/v4/users`
*   **Method:** Not determined from available code (behavioral documentation only).
*   **Description:** User creation endpoint.
*   **Specific Behavior:** The first user created via this endpoint automatically receives the `system_admin` role.
*   **Source:** `files/AGENTS.CLOUD.md`

## External Service Integrations

### AI Service Providers
The module integrates with multiple external AI service providers via the `mattermost-ai` plugin.

*   **Supported Providers:**
    *   `openai`
    *   `openaicompatible`
    *   `azure`
    *   `anthropic`
    *   `asage`
    *   `cohere`
    *   `bedrock`
    *   `mistral`
*   **Configuration Protocol:** The plugin configuration requires a JSON object (not a JSON string) containing `services` and `bots` arrays.
*   **Security Constraint:** API keys for these services must never be logged or printed.
*   **Source:** `files/AGENTS.CLOUD.md`

### Agent Skills (Vercel Labs)
The module utilizes an external agent skill component.

*   **Component:** `agent-browser`
*   **Source:** Vercel Labs GitHub repository.
*   **Integrity Verification:** Uses SHA-256 hash verification to ensure the integrity of the downloaded skill component.
*   **Protocol:** Dependency locking via `skills-lock.json`.
*   **Source:** `files/skills-lock.json`

## Configuration Interfaces

### Plugin Configuration Structure
The `mattermost-ai` plugin requires a specific configuration format to function correctly.

*   **Format:** JSON Object.
*   **Constraint:** The configuration field must be a JSON object, explicitly *not* a JSON string.
*   **Structure:** Nested object containing `services` and `bots` arrays.
*   **Source:** `files/AGENTS.CLOUD.md`

### Dependency Locking
*   **File:** `skills-lock.json`
*   **Purpose:** Tracks versions and computed hashes of external agent skills.
*   **Data Structure:**
    *   Root object: Contains version and skills configuration.
    *   Skills object: Container for tracked agent skills.
    *   Agent Configuration: Includes source, sourceType, and computedHash.
*   **Source:** `files/skills-lock.json`

## Communication Protocols

### Email (Vulnerability Reporting)
*   **Protocol:** `mailto`
*   **Endpoint:** `responsibledisclosure@mattermost.com`
*   **Usage:** Used for the reporting of security-sensitive information (vulnerabilities) instead of public GitHub issues.
*   **Source:** `files/SECURITY.md`

## Security & Authorization

### API Key Handling
*   **Rule:** API keys for integrated AI services must never be logged or printed to standard output/logs.
*   **Source:** `files/AGENTS.CLOUD.md`

### Role Assignment
*   **Rule:** The initial system setup relies on the logic that the first user created via the `/api/v4/users` endpoint is granted the `system_admin` role.
*   **Source:** `files/AGENTS.CLOUD.md`

## CLI Interfaces (Local Utilities)

### `enable-claude-docs.sh`
*   **Type:** Bash Script.
*   **Interface:** Command-line execution.
*   **Function:** Iterates through the file system to find files named `CLAUDE.OPTIONAL.md` (excluding `node_modules`) and copies them to `CLAUDE.md`.
*   **Side Effects:** Overwrites existing `CLAUDE.md` files; modifies the local file system.
*   **Error Handling:** Relies on command exit status; no explicit error handling logic is present in the script.
*   **Source:** `files/enable-claude-docs.sh`


---

## Summary

# Interfaces Documentation: `files`
