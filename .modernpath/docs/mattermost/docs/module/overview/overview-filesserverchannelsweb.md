# Overview: server/channels/web

**Tier:** module
**Angle:** overview
**Target:** `server/channels/web`

---

# Module Overview: server/channels/web

## Executive Summary

The `server/channels/web` module serves as the primary HTTP gateway for the Channels Core subsystem. It is responsible for managing the entire lifecycle of web requests, from the initial connection and security enforcement to authentication and final response generation. The module enables users to access the platform via web browsers, desktop clients, and mobile devices by serving the necessary application files and handling secure authentication flows.

In addition to user access, this module facilitates integration with external systems through webhook endpoints. It acts as the central security layer, enforcing policies such as rate limiting, Cross-Site Request Forgery (CSRF) protection, and content security policies to ensure the integrity and safety of the application. By abstracting the complexities of HTTP handling, session management, and third-party authentication protocols (OAuth and SAML), the module provides a stable and secure interface for the core application logic.

## Functional Purpose

Based on the explicit code summaries and file purposes, the module exists to:

*   **Provide a Secure Web Interface:** To route incoming HTTP requests, enforce security policies, and prepare the request context for downstream handlers.
*   **Manage Authentication:** To handle complex authentication workflows, including OAuth 2.0 authorization flows, SAML Single Sign-On (SSO), and guest magic link logins.
*   **Serve Application Assets:** To deliver the web client application files (JavaScript bundles, plugins, and assets) and enforce client compatibility requirements.
*   **Process Integrations:** To receive, parse, and dispatch incoming webhook and command requests from external systems.
*   **Control Access:** To validate sessions, permissions, and request parameters to ensure only authorized actions are performed.

## Key Capabilities and Features

### Authentication & Identity Management
*   **OAuth 2.0 Support:** Manages authorization server metadata, user consent flows, and token endpoints. Supports PKCE (Proof Key for Code Exchange) for public clients and handles third-party login completions.
*   **SAML SSO:** Handles SAML-based authentication for enterprise login, including specific flows for mobile apps (using code exchange) and desktop apps. It manages session creation and actions like user invitation or email-to-SSO conversion.
*   **Magic Link Authentication:** Provides a mechanism for guest users to log in via one-time magic link tokens, including rate limiting to prevent brute force attacks.

### Security & Compliance
*   **Request Security:** Enforces maximum URL lengths, validates payload sizes, and applies rate limiting per user ID.
*   **Session & Token Management:** Validates session tokens, handles Multi-Factor Authentication (MFA) requirements, and manages User Access Tokens.
*   **Protection Mechanisms:** Implements CSRF (Cross-Site Request Forgery) token validation and sets security headers such as Content Security Policy (CSP), HTTP Strict Transport Security (HSTS), and Frame Options.
*   **Audit Logging:** Automatically records audit logs for user actions, including IP addresses, session IDs, and specific action paths, with specific handling for permission errors.

### Web Interface & Compatibility
*   **Static Asset Serving:** Serves JavaScript bundles, plugin files, and other static assets with aggressive caching strategies (e.g., 1-year cache control) for performance.
*   **Client Compatibility:** Checks user agent strings to enforce minimum supported versions for browsers (e.g., Safari 12+, IE 12+) and desktop applications. Redirects unsupported clients to dedicated error/download pages.
*   **Root Page Rendering:** Serves the main HTML entry point, injecting dynamic OpenGraph meta tags for SEO and social sharing previews.

### Integration & Data Handling
*   **Incoming Webhooks:** Accepts and processes data from external integrations via webhooks. Supports multiple content types (JSON, URL-encoded, multipart) and handles rich payloads with attachments.
*   **Parameter Validation:** Centralizes the parsing and validation of HTTP request parameters, applying type conversions, default values, and maximum limits for pagination (e.g., max 200 items per page).

## Target Audience

Based on the roles and entities referenced in the code:

*   **End Users:** Regular users accessing the system via web browsers, mobile apps, or desktop clients.
*   **Guest Users:** Temporary users accessing the system via magic links.
*   **System Administrators:** Users with elevated permissions managing the system.
*   **Bots:** Automated entities that may interact via webhooks or API tokens.
*   **External Systems:** Third-party services that push data into the platform via incoming webhooks.

## Business Domain Context

The module operates within the **Channels Core** subsystem of a messaging and collaboration platform (indicated by file paths referencing `mattermost`). It handles the "front door" interactions, translating standard HTTP requests into internal application commands. The domain involves real-time communication, team collaboration, and secure enterprise integration.

## High-Level Architecture

The module follows a layered architecture that handles HTTP requests before they reach the core application logic:

```mermaid
graph TD
    A[Client / Browser / External System] -->|HTTP Request| B[Web Router]
    B --> C[Security Middleware]
    C -->|Checks Auth, CSRF, Rate Limits| D[Request Context]
    D --> E{Request Type?}
    E -->|Auth Flow| F[OAuth / SAML / Magic Link Controllers]
    E -->|Integration| G[Webhook Handlers]
    E -->|App Load| H[Static File Server]
    E -->|API Call| I[Core Application Layer]
    F --> I
    G --> I
    H -->|Assets/HTML| A
    I -->|Response| A
```

*   **Router (`Web` struct):** Initializes routes and directs traffic to specific handlers.
*   **Middleware (`Handler` struct):** Performs global security checks (CSRF, Headers, Rate Limiting).
*   **Context (`Context` struct):** Manages request-scoped data, audit logging, and error handling.
*   **Controllers:** Specialized handlers for specific domains (OAuth, SAML, Webhooks).

## Technology Stack

The module is implemented entirely in **Go**. Key technologies and libraries detected in the codebase include:

*   **HTTP Routing:** `gorilla/mux`
*   **Web Server:** Standard library `net/http`
*   **Testing:** `testify` (assert, require)
*   **User Agent Parsing:** `avct/uasurfer`
*   **Versioning:** `blang/semver/v4`
*   **Compression:** `klauspost/compress/gzhttp`
*   **Schema Decoding:** `gorilla/schema`

## Key Metrics and Operational Limits

The code explicitly defines several operational constraints and limits:

*   **SAML Response Size:** Maximum allowed size is **2MB**.
*   **Pagination:** Default page size is **60**, with a hard maximum of **200** items per page.
*   **Caching:** Static plugin files are cached for **1 year** (31,556,926 seconds).
*   **Browser Support:** Minimum supported versions include Safari 12+ and Internet Explorer 12+.
*   **Audit Logging:** Permission errors automatically trigger specific log levels (`LevelPerms`).


---

## Summary

# Module Overview: server/channels/web
