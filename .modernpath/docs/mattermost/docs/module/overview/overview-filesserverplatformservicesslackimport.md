# Overview: server/platform/services/slackimport

**Tier:** module
**Angle:** overview
**Target:** `server/platform/services/slackimport`

---

# Executive Summary: Slack Import Service

The `slackimport` module provides a specialized service for migrating workspace data from Slack to the Mattermost platform. It solves the critical business problem of data portability by allowing organizations to transition their communication history, user accounts, and shared files into Mattermost without losing context or institutional knowledge.

The service provides value by automating the complex transformation of Slack's proprietary data structures—including nested JSON files, specific text markup, and user/channel mention syntax—into Mattermost-compatible formats. By handling these conversions programmatically, the module ensures that historical conversations remain readable and that user identities are correctly mapped across systems.

## Business Purpose and Goals
The primary purpose of this module is to facilitate the ingestion and transformation of Slack workspace exports. Based on the implemented logic, the goals include:
*   **Data Fidelity:** Maintaining the integrity of conversations by converting Slack-specific formatting (like blockquotes and special mentions) into standard Markdown.
*   **Automated Provisioning:** Reducing administrative overhead by automatically creating users and channels found within the import package.
*   **Resource Management:** Protecting system stability during large imports through constraints such as a 70MB maximum size for individual files within the import archive.
*   **Data Normalization:** Ensuring Slack data adheres to Mattermost's architectural constraints, such as character limits for channel names and descriptions.

## Key Capabilities and Features
*   **Archive Processing:** Orchestrates the end-to-end reading and parsing of Slack export ZIP files, specifically targeting standard files like `channels.json`, `users.json`, `dms.json`, and `groups.json`.
*   **Identity Management:** Creates Mattermost user accounts based on Slack profiles. It includes logic to generate placeholder email addresses (e.g., `username@example.com`) if a Slack user record lacks one.
*   **Intelligent Content Transformation:**
    *   **Mentions:** Converts Slack's internal ID-based mentions (e.g., `<@U123>`) into human-readable Mattermost mentions (e.g., `@username`).
    *   **Markup Conversion:** Translates Slack's text syntax for bold, strikethrough, and blockquotes into standard Markdown.
    *   **Timestamp Alignment:** Normalizes Slack's decimal timestamps into the millisecond format required by the Mattermost database.
*   **Channel Recreation:** Reconstitutes the workspace structure by creating Public, Private, Direct, and Group Message channels.
*   **Media Migration:** Supports the migration of file attachments, specifically looking for and processing data within a designated `__uploads` directory in the export.

## Target Audience/Users
Not explicitly documented in the codebase, though the functionality implies use by System Administrators or automated migration tools performing platform transitions.

## Business Domain Context
The module operates within the **Platform Services** subsystem, specifically focusing on **Data Migration and Interoperability**. It acts as a bridge between two different communication domain models, ensuring that Slack's "Workspace" concept maps correctly to Mattermost's "Team" and "Channel" structures.

## High-Level Architecture
The system follows a transformation pipeline pattern:
1.  **Ingestion Layer:** Reads the Slack ZIP archive and extracts raw JSON data.
2.  **Parsing Layer:** Deserializes JSON into internal Go structures representing Slack entities (Users, Channels, Posts).
3.  **Transformation Layer:** Applies business rules to sanitize names, convert markup, and reformat timestamps.
4.  **Action Layer (Persistence):** Uses a dependency-injected "Actions" interface to execute side effects, such as creating records in the database or saving files to the storage backend.

## Technology Stack Summary
*   **Language:** Go
*   **Data Formats:** JSON (for metadata), ZIP (for the export package), Multipart MIME (for file handling).
*   **Core Logic:** Heavy use of Regular Expressions for text pattern replacement and transformation.
*   **External Integrations:** Interacts with the Mattermost server core via internal model and store dependencies.

## Key Metrics and Constraints
*   **Maximum File Size:** 70MB per individual file within the import archive.
*   **Channel Name Constraints:** Validated against the regex `^[a-zA-Z0-9\-_]+$`.
*   **Data Length Limits:**
    *   **Channel Display Name/Name:** 64 characters.
    *   **Channel Purpose:** 250 characters.
    *   **Channel Header:** 1024 characters.


---

## Summary

# Executive Summary: Slack Import Service
