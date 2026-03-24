# Overview: server/platform/services/remotecluster

**Tier:** module
**Angle:** overview
**Target:** `server/platform/services/remotecluster`

---

# Remote Cluster Service Overview

## Executive Summary
The Remote Cluster Service is a core platform component that enables "Secured Connections" between independent Mattermost instances (clusters). It provides a robust framework for inter-cluster communication, allowing separate installations to exchange messages, synchronize user profile data, and share files securely. By abstracting the complexities of network transport and authentication, the service facilitates a distributed environment where multiple Mattermost servers can operate as a connected ecosystem.

The service is designed for high reliability and performance, utilizing asynchronous background processing to ensure that cross-cluster data synchronization does not impact the responsiveness of the local server. It includes integrated health monitoring to track the connectivity status of remote endpoints and employs leadership-aware logic to ensure that communication tasks are managed efficiently within high-availability environments.

## Business Purpose and Goals
The primary business purpose of the Remote Cluster Service is to facilitate secure, automated synchronization between disparate Mattermost environments. Key goals evidenced in the implementation include:

*   **Secure Federation:** Establishing verified links between clusters using a structured invitation and confirmation workflow that includes token-based authentication and rotation to prevent unauthorized access.
*   **Data Consistency:** Ensuring that user identity markers, specifically profile images, and shared content remain consistent across all connected clusters.
*   **Operational Resilience:** Monitoring the health of remote connections through periodic heartbeats (pings) to provide real-time visibility into the status of the distributed network.
*   **Resource Efficiency:** Managing outbound communication through a controlled worker pool and leadership-aware execution, ensuring that only the active leader node in a cluster handles transmission tasks.

## Key Capabilities and Features
*   **Secure Invitation Workflow:** Handles the acceptance and confirmation of connection requests from remote sites. It supports multiple protocol versions and implements security measures such as token rotation during the confirmation process to prevent reuse attacks.
*   **Topic-Based Message Routing:** Provides a flexible "publish-subscribe" model where messages are routed to specific clusters or local listeners based on defined topics.
*   **Asynchronous Data Transfer:** 
    *   **File Sharing:** Background transmission of files to remote clusters with built-in timeout handling.
    *   **Profile Image Sync:** Automatically uploads user profile images (specifically 128x128 PNGs) to remote instances to maintain consistent user identity.
*   **Connectivity & Health Monitoring:** A background loop periodically pings remote clusters to measure network latency and clock skew. It notifies the system of connection state changes (online/offline).
*   **Ordered Message Delivery:** Uses hash-based routing to ensure that messages intended for a specific remote cluster are processed in the order they were sent, even when using multiple concurrent processing channels.
*   **Leadership Awareness:** Automatically pauses or resumes active operations (like pings and message sending) based on whether the current node is the elected leader of the local cluster.

## Target Audience/Users
Not explicitly documented in the codebase; however, the functionality is intended for system administrators managing multi-site Mattermost deployments and developers building features that require cross-cluster synchronization (such as Shared Channels).

## Business Domain Context
The module operates within the **Platform Services** subsystem, specifically focusing on **Distributed Systems** and **Inter-Cluster Federation**. It manages the lifecycle of "Remote Cluster" entities, which represent external Mattermost installations authorized to communicate with the local server.

## High-Level Architecture
The service acts as a gateway between the local Mattermost instance and external clusters:

1.  **Outbound Path:** Features (like Shared Channels) enqueue tasks (Messages, Files, or Images). These are routed through a **Worker Pool** (defaulting to 10 concurrent channels) and sent via **HTTP** to the remote cluster's API.
2.  **Inbound Path:** Incoming requests from remote clusters are received, authenticated, and routed to registered **Topic Listeners** for processing.
3.  **Health Layer:** A **Ping Generator** periodically triggers health checks, updating the **Store** with the latest connectivity status and reporting performance data to the **Metrics** system.

## Technology Stack Summary
*   **Language:** Go (Golang)
*   **Transport:** HTTP (REST and Multipart Form Data for file/image uploads)
*   **Data Format:** JSON (for message payloads and responses)
*   **Concurrency:** Goroutine-based worker pools with hash-based task distribution
*   **Security:** Token-based authentication with support for protocol-specific token rotation

## Key Metrics
The service tracks several operational metrics to ensure health and performance:
*   **Connectivity Status:** Real-time online/offline state of each remote cluster.
*   **Network Latency:** Round-trip time for heartbeat pings.
*   **Clock Skew:** Time difference between the local server and remote clusters.
*   **Delivery Success Rates:** Tracking successful transmissions versus timeouts or HTTP errors.
*   **Buffer Capacity:** Monitoring the outbound task queue to detect if the system is reaching its processing limits (BufferFull errors).


---

## Summary

# Remote Cluster Service Overview
