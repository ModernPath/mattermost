# Use Cases: files

**Tier:** module
**Angle:** use_cases
**Target:** `files`

---

# Use Cases Documentation: `files`

## Module Overview
The `files` module serves as the primary documentation, configuration, and utility hub for the Mattermost platform. It provides resources for project understanding, security policy adherence, contribution guidelines, and specific developer workflows for enterprise and AI agent environments. The module includes a utility script for managing documentation visibility and a lock file for dependency integrity verification.

**Note:** This module consists primarily of documentation, configuration data, and shell scripting. It does not contain application logic, UI controllers, or database models.

---

## User Roles and Personas
*   **Status:** Not explicitly defined in code
*   **Inferred Roles:** Based on the documentation content, the module targets the following personas:
    *   **Developers/Contributors:** Users seeking to build, test, or contribute to the Mattermost codebase (targeted by `CONTRIBUTING.md`, `AGENTS.CLOUD.md`, `enable-claude-docs.sh`).
    *   **Security Researchers:** Users needing to report vulnerabilities (targeted by `SECURITY.md`).
    *   **System Administrators/Users:** Users seeking general product information and installation guides (targeted by `README.md`).

---

## Key User Workflows

### 1. Project Discovery and Navigation
**Trigger:** A user or developer opens the repository to understand the project or find resources.
**Workflow:**
1.  User accesses the `README.md` file.
2.  User reads the high-level description of the platform (open-core, self-hosted, Go/React stack).
3.  User utilizes provided links to navigate to external resources for installation guides, product documentation, and API options.

### 2. Reporting Security Vulnerabilities
**Trigger:** A user discovers a security-sensitive issue.
**Workflow:**
1.  User accesses `SECURITY.md`.
2.  User identifies the constraint: **Do not** use GitHub issues for security-sensitive communication.
3.  User sends an email to `responsibledisclosure@mattermost.com` or uses the web form at `https://mattermost.com/security-vulnerability-report/`.

### 3. Contributing to the Project
**Trigger:** A developer intends to contribute code.
**Workflow:**
1.  Developer accesses `CONTRIBUTING.md`.
2.  Developer reads high-level guidance regarding pull requests and code review processes.
3.  Developer navigates to external resources: "Mattermost Contribution Guide", "Mattermost Handbook", and "Mattermost Code Review Process" for detailed instructions.

### 4. Setting up Enterprise and AI Development Environment
**Trigger:** A developer needs to configure a local dual-repo environment with AI agents.
**Workflow:**
1.  Developer accesses `AGENTS.CLOUD.md`.
2.  Developer follows instructions to set up the monorepo, private enterprise repo, and AI agents plugin.
3.  Developer configures the `mattermost-ai` plugin with specific AI service providers (Anthropic, OpenAI, Azure, etc.).
4.  Developer executes startup procedures for services (PostgreSQL 14, Docker Compose, etc.).
5.  Developer runs linting, testing, and building commands using the required `BUILD_ENTERPRISE_DIR` environment variable.

### 5. Enabling Optional Claude Documentation
**Trigger:** A developer wants to activate optional documentation files for local use.
**Workflow:**
1.  Developer executes the `enable-claude-docs.sh` script.
2.  Script scans the file system for files named `CLAUDE.OPTIONAL.md`.
3.  Script excludes any files located in `node_modules` directories.
4.  Script copies found files to `CLAUDE.md` (which are gitignored).
5.  **Result:** Optional documentation becomes active locally without affecting the repository.

---

## Business Process Flows

### Dependency Integrity Verification
**Description:** Ensuring the `agent-browser` skill component is valid and reproducible.
**Process:**
1.  The system references `files/skills-lock.json`.
2.  The system verifies the SHA-256 hash of the `agent-browser` skill (sourced from Vercel Labs) against the `computedHash` in the lock file.
3.  **Constraint:** The version and hash must match the lock file to ensure integrity.

### Security Update Lifecycle
**Description:** Determining eligibility for security updates.
**Process:**
1.  Security updates are released.
2.  **Constraint:** Updates are only provided for the latest 3 releases and the current Extended Support Release (ESR).
3.  **Constraint:** Details on security updates are announced 30 days after the availability of the update.

### AI Plugin Configuration
**Description:** Configuring the AI agents plugin for the enterprise environment.
**Process:**
1.  Administrator/Developer defines the configuration for the `mattermost-ai` plugin.
2.  **Constraint:** The `config` field must be a JSON object, not a JSON string.
3.  **Constraint:** Supported AI service types are restricted to: `openai`, `openaicompatible`, `azure`, `anthropic`, `asage`, `cohere`, `bedrock`, `mistral`.
4.  **Constraint:** API keys must never be logged or printed.

### Localization Management
**Description:** Managing translation files during development.
**Process:**
1.  Developer makes changes to localization files.
2.  **Constraint:** Changes must ONLY be made to `en.json` files; changes to other localization files are prohibited.

### Initial System Administration Setup
**Description:** Assigning administrative privileges during initial setup.
**Process:**
1.  The first user is created via the `/api/v4/users` endpoint.
2.  **Rule:** This user automatically receives the `system_admin` role.

---

## Edge Cases and Error Handling

### Documentation Activation Script (`enable-claude-docs.sh`)
*   **Overwriting Risk:** Re-running the script will overwrite any manual changes made to `CLAUDE.md` files.
    *   *Mitigation:* The script includes a warning message recommending that users edit the `CLAUDE.OPTIONAL.md` source files instead of the generated `CLAUDE.md` files.
*   **Exclusion Logic:** The script explicitly handles the edge case of dependency directories by excluding `node_modules` from the search path.

### Security Policy Constraints
*   **Improper Disclosure:** Users attempting to use GitHub issues for security reports are explicitly instructed against doing so via the business rules in `SECURITY.md`.

---

## Common Usage Patterns

*   **External Referencing:** Most workflows in this module involve reading documentation locally to retrieve URLs or instructions for external systems (e.g., visiting `docs.mattermost.com` for the changelog, visiting external guides for contribution).
*   **Environment Variable Dependency:** Development workflows for the enterprise environment (`AGENTS.CLOUD.md`) consistently require the passing of the `BUILD_ENTERPRISE_DIR` environment variable to `make` commands.
*   **File Naming Conventions:** The documentation activation utility relies on specific naming patterns (`CLAUDE.OPTIONAL.md` -> `CLAUDE.md`) to function.


---

## Summary

# Use Cases Documentation: `files`
