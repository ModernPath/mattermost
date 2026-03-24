# Overview: server/platform/services/imageproxy

**Tier:** module
**Angle:** overview
**Target:** `server/platform/services/imageproxy`

---

# Image Proxy Service Overview

## Executive Summary

The Image Proxy Service is a platform component designed to securely fetch and serve remote images on behalf of the application. It acts as an intermediary between the client and external image sources, ensuring that all content served through the system adheres to strict security and validation standards. By centralizing image retrieval, the module mitigates risks associated with external content, specifically preventing Cross-Site Scripting (XSS) attacks through rigorous content type enforcement and SVG blocking.

The service provides value by offering configurable backend strategies to handle image requests. It can operate in a "Local" mode, where it fetches and validates images directly, or an "AtmosCamo" mode, which offloads processing to a remote proxy service using signed URLs. This flexibility allows the system to adapt to different infrastructure requirements while maintaining consistent security policies, such as setting HTTP security headers and managing caching logic.

## Business Purpose and Goals

The primary business purpose evidenced in the code is to provide a **secure image proxying** capability. The explicit goals include:

*   **Security Enforcement:** To prevent stored XSS attacks by strictly blocking SVG content, regardless of how the content is labeled by the remote server.
*   **Content Validation:** To ensure that only specific, whitelisted image content types are served to clients, rejecting non-image files (e.g., PDFs) or unknown types.
*   **Access Control:** To manage the fetching of remote resources through a controlled endpoint, preventing the proxying of local server resources or relative paths that could cause loops.

## Key Capabilities and Features

Based on the implemented code logic, the service provides the following capabilities:

*   **Remote Image Fetching:** Retrieves images from remote URLs and serves them to the client.
*   **XSS Prevention via SVG Blocking:** Actively detects and blocks SVG content. This includes deep inspection of the response body to identify SVGs even if they are mislabeled as other image types (e.g., `image/png`) or encoded with different character sets (e.g., UTF-16).
*   **Content Type Whitelisting:** Enforces a strict list of allowed image content types. Responses that do not match the whitelist result in a 403 Forbidden error.
*   **HTTP Caching and Optimization:** Supports standard HTTP caching headers and conditional requests (e.g., `304 Not Modified`) to optimize bandwidth and performance.
*   **Security Header Injection:** Automatically sets security headers, such as `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options`, on all proxied responses.
*   **Signed URL Generation (AtmosCamo):** Generates cryptographically signed URLs (HMAC-SHA1) for remote proxy backends to ensure authorized access to proxied content.
*   **Dynamic Configuration:** Supports runtime switching between different backend implementations (Local vs. AtmosCamo) without requiring a restart, reacting to configuration changes.
*   **URL Normalization:** Correctly handles relative URLs, protocol-relative URLs, and data URIs, ensuring only valid external URLs are proxied.

## Target Audience/Users

*   **Not explicitly documented** in the codebase. The code does not define specific user personas or stakeholders.

## Business Domain Context

This module operates within the **Platform Services** subsystem. It functions as a utility service for a web application platform (inferred from dependencies and paths), specifically handling the "Image Proxy" domain. It manages the flow of image assets from external origins into the platform, ensuring they meet the platform's safety and formatting standards before being delivered to the end-user.

## High-Level Architecture

The system is composed of the following core components:

*   **ImageProxy Service:** The central orchestrator that manages configuration, listens for configuration updates, and routes requests to the appropriate backend strategy.
*   **LocalBackend:** A backend implementation that directly fetches images from remote URLs, performs content validation (including SVG detection), and serves the response with security headers.
*   **AtmosCamoBackend:** A backend implementation that redirects clients or fetches content from a remote Atmos/Camo-compatible proxy server using signed URLs.
*   **Configuration Service:** An external dependency that provides settings (e.g., SiteURL, proxy type) which the ImageProxy service consumes to adjust behavior.

## Technology Stack Summary

*   **Languages:** Go (Golang)
*   **Key Libraries:**
    *   `net/http`: For HTTP client and server operations.
    *   `crypto/hmac` & `crypto/sha1`: For generating signed URLs in the AtmosCamo backend.
    *   `golang.org/x/text`: For text encoding detection (UTF-16) during content validation.

## Key Metrics or Scale Information

*   **Not determined from available code.** The provided analysis data does not contain specific configuration values regarding cache sizes, timeout limits, or request throughput limits.


---

## Summary

# Image Proxy Service Overview
