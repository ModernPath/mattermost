# Overview: server/channels/app/platform

**Tier:** module
**Angle:** overview
**Target:** `server/channels/app/platform`

---

# Executive Summary: Platform Services Module

The `server/channels/app/platform` module serves as the foundational infrastructure layer for the Mattermost server. It acts as a central orchestrator for non-entity-specific services, ensuring that core system functions—such as database connectivity, real-time communication, configuration management, and clustering—operate reliably and in sync.

This module provides the "glue" that allows the server to scale from a single instance to a high-availability cluster. It manages the lifecycle of critical components like the Elasticsearch engine, the enterprise licensing system, and the WebSocket infrastructure that powers real-time updates. By handling complex background tasks like session caching, user status broadcasting, and graceful shutdowns, the Platform Service ensures a stable environment for the application's business logic to execute.

## Business Purpose and Goals

The primary business purpose of this module is to provide a resilient and scalable platform for enterprise-grade communication. Based on the implemented code, the module pursues several key goals:

*   **System Reliability:** Implements "lossless reconnection" for real-time communication, ensuring users do not miss messages during brief network interruptions.
*   **High Availability & Scalability:** Facilitates multi-node clustering with leader election and state synchronization, allowing the system to handle larger user bases and remain operational if a single node fails.
*   **Enterprise Compliance:** Manages the validation and enforcement of Enterprise licenses, gating premium features (such as database read replicas) and ensuring seat-count compliance.
*   **Operational Visibility:** Provides diagnostic tools, such as the automated generation of "Support Packets" and a dedicated metrics server, to help administrators troubleshoot issues and monitor system health.
*   **Performance Optimization:** Uses multi-layered caching and sharded WebSocket hubs (distributed across available CPUs) to minimize database load and maximize concurrent connection capacity.

## Key Capabilities and Features

*   **Real-Time Communication (WebSockets):** Manages a sharded hub system for bidirectional communication. Features include a "dead queue" mechanism to buffer messages for clients that temporarily disconnect and automatic user-presence tracking.
*   **Cluster Management:** Handles inter-node communication, cluster discovery, and leader election. It ensures that when a configuration change or a user status update occurs on one node, it is propagated to all other nodes in the cluster.
*   **Search Engine Orchestration:** Automatically manages the lifecycle of the Elasticsearch engine, including starting, stopping, and reconfiguring the engine based on license changes or configuration updates.
*   **Session & Presence Management:** Controls the creation, revocation, and caching of user sessions. It also manages real-time user statuses (Online, Away, Do Not Disturb, Offline) and broadcasts these changes across the platform.
*   **Dynamic Configuration:** Supports real-time updates to server settings without requiring a full restart. It includes logic to sanitize sensitive information (like passwords or keys) before sharing configuration data with clients or in support logs.
*   **Feature Flag Synchronization:** Integrates with external management services (e.g., Split) to dynamically enable or disable features for specific user groups or environments.
*   **System Diagnostics:** Orchestrates the collection of system metadata, sanitized configurations, and runtime performance profiles (CPU/Memory) into a standardized support packet for technical troubleshooting.
*   **Server "Busy" State:** Provides a mechanism to flag the server as under high load, allowing it to temporarily disable non-critical background services to prioritize core stability.

## Target Audience/Users

Not explicitly documented in the codebase, but the features suggest three primary groups:
1.  **End-Users:** Benefit from real-time message delivery, accurate presence indicators, and reliable connections.
2.  **System Administrators:** Utilize the configuration management, licensing tools, and support packet generation for maintenance and troubleshooting.
3.  **Developers/Integrators:** Interact with the WebSocket router and plugin hooks to extend platform functionality.

## Business Domain Context

The module operates within the **Infrastructure and Platform Orchestration** domain. It is responsible for the "plumbing" of a distributed, real-time communication system, focusing on state consistency, resource management, and enterprise-grade security and licensing.

## High-Level Architecture

The module follows a **Layered Architecture** centered around the `PlatformService` struct:

*   **Core Orchestrator (`PlatformService`):** The central hub connecting all sub-services.
*   **Communication Layer:** Comprised of the `Hub` (sharded WebSocket management), `WebConn` (individual client connections), and `Cluster` (inter-node messaging).
*   **Storage & Cache Layer:** Integrates SQL databases with a `localcachelayer` and `searchlayer` (Elasticsearch).
*   **Management Services:** Dedicated handlers for `License` validation, `Config` management, and `FeatureFlag` synchronization.
*   **Diagnostic/Monitoring Layer:** Includes the `platformMetrics` server and `SupportPacket` generator.

## Technology Stack Summary

*   **Language:** Go (Golang)
*   **Real-Time:** WebSockets (via `gorilla/websocket`)
*   **Data Serialization:** JSON, Msgpack, YAML
*   **Search:** Elasticsearch
*   **Security:** JWT (for licenses), ECDSA P-256 (for asymmetric signing keys)
*   **Routing:** Gorilla Mux (for metrics and profiling endpoints)
*   **Diagnostics:** Go pprof (CPU, Heap, and Goroutine profiling)

## Key Metrics and Scale Information

*   **Concurrency:** WebSocket hubs are sharded based on the number of available CPUs to optimize performance.
*   **Reliability:** The "dead queue" for WebSockets has a fixed capacity (defined by `deadQueueSize`) to balance memory usage with message recovery needs.
*   **Performance:** Status updates and session activity are governed by timeouts (e.g., `SessionActivityTimeout`) to prevent excessive database writes.
*   **Availability:** Minimum "Busy" state duration is enforced at 1 second to prevent rapid state oscillation.


---

## Summary

# Executive Summary: Platform Services Module
