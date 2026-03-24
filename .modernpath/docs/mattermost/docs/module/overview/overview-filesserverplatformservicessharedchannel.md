# Overview: server/platform/services/sharedchannel

**Tier:** module
**Angle:** overview
**Target:** `server/platform/services/sharedchannel`

---

# Shared Channel Service Overview

## Executive Summary

The Shared Channel Service enables the sharing of communication channels across different Mattermost instances, referred to as remote clusters. It solves the problem of data fragmentation by providing a mechanism to synchronize content, membership, and user statuses between geographically or organizationally separate systems. The value provided is a consistent, unified view of channel conversations and participants, regardless of the specific instance where the data originated.

The system operates on a push-based synchronization model, ensuring that updates such as new posts, reactions, and file attachments are propagated to connected clusters. It manages the lifecycle of these shared relationships, handling invitations, conflict resolution to ensure data integrity, and graceful handling of offline scenarios where a remote cluster is temporarily unreachable.

## Business Purpose and Goals

Based on the provided documentation and code analysis, the explicit purpose of this module is to implement the architecture and operational flows required for shared channels. The specific goals evidenced in the codebase include:

*   **Cross-Instance Connectivity:** To establish and manage connections between Mattermost instances via Remote Cluster entities.
*   **Data Consistency:** To ensure that posts, user profiles, reactions, and file attachments are synchronized across instances using cursor-based tracking.
*   **Membership Management:** To synchronize channel membership lists, handling additions and removals while enforcing authorization rules (e.g., ensuring a remote cluster can only manage its own users).
*   **Operational Resilience:** To support offline scenarios by queuing tasks and pending invitations, processing them automatically when remote clusters reconnect.

## Key Capabilities and Features

The module implements the following core capabilities based on the analyzed code:

*   **Channel Invitation Management:** Administrators can invite remote clusters to share a channel. The system handles the creation of the channel on the remote side if it does not exist and supports "Read-Only" channel modes.
*   **Content Synchronization:** Automatically synchronizes new and edited posts, reactions, and post acknowledgements between clusters. This includes batching logic (e.g., up to 100 posts per batch) to optimize performance.
*   **Membership Synchronization:** Keeps channel membership lists in sync across clusters. This includes:
    *   Real-time updates when users are added or removed.
    *   Bulk synchronization for reconnected remotes using delta updates based on timestamps.
    *   Conflict detection to ensure only the most recent changes are applied.
*   **User Profile and Status Sync:** Propagates changes to user profiles and online statuses to remote clusters, ensuring user identities remain consistent.
*   **File Attachment Sync:** Manages the transfer of file attachments associated with posts, including the creation of upload sessions and validation of file size limits.
*   **Permalink Transformation:** Automatically rewrites links (permalinks) within posts so they function correctly across different hostnames and team names.
*   **Task Queue and Retry Logic:** Utilizes an internal task queue to schedule synchronization operations. It implements retry mechanisms with exponential backoff to handle transient failures.
*   **Conflict Resolution:** Uses timestamps to determine the precedence of conflicting changes, particularly for membership updates, ensuring data integrity.

## Target Audience/Users

*   **Not explicitly documented in the codebase.** (The code refers to "users" and "remotes" but does not define specific user personas or business roles).

## Business Domain Context

The module operates within the domain of distributed communication systems. It facilitates collaboration across boundaries defined by "Remote Clusters"—distinct Mattermost deployments. The domain logic distinguishes between "Home" channels (the origin) and "Remote" channels (the destination), enforcing strict rules about where invitations can originate and how data flows between these entities.

## High-Level Architecture

The architecture is centered around a **Shared Channel Service** that orchestrates synchronization between a local instance and one or more **Remote Clusters**.

```mermaid
graph TD
    subgraph "Local Mattermost Instance"
        SCService[Shared Channel Service]
        TaskQueue[Sync Task Queue]
        Store[(Data Store)]
        
        SCService --> TaskQueue
        SCService --> Store
    end

    subgraph "Remote Mattermost Instance"
        RemoteService[Remote Cluster Service]
    end

    subgraph "Data Flow"
        ChannelChange[Channel/Membership Change] -->|Notify| SCService
        SCService -->|Queue Task| TaskQueue
        TaskQueue -->|Process & Fetch Data| SCService
        SCService -->|Send Sync Message| RemoteService
        RemoteService -->|Receive & Process| SCService
    end

    SCService -.->|Leadership Check| LeaderNode[Cluster Leader]
```

**Component Descriptions:**

*   **Shared Channel Service:** The central orchestrator that manages the lifecycle of shared channels, processes incoming messages, and schedules outgoing synchronization tasks. It activates only on the cluster leader node.
*   **Task Queue:** A mechanism that queues synchronization tasks (triggered by channel changes, user updates, etc.) to manage load and allow for batching/deduplication.
*   **Remote Cluster Service:** Represents the interface for communicating with external Mattermost instances. It handles the physical transmission of messages and monitors the online/offline status (heartbeat) of remotes.
*   **Data Store:** Persists shared channel metadata, synchronization cursors (to track progress), and remote cluster relationships.

## Technology Stack Summary

The module is implemented using the following technologies explicitly detected in the codebase:

*   **Languages:** Go (primary implementation logic), Markdown (documentation), YAML (configuration).
*   **Communication Protocols:** HTTP (for Remote Procedure Calls to remote clusters).
*   **Data Serialization:** JSON (for encoding synchronization messages).
*   **Concurrency Patterns:** Goroutines and Mutexes (for managing the sync loop and concurrent task processing).
*   **Architectural Patterns:** Service Layer, Repository Pattern (via Store interface), Observer Pattern (for leader change listeners), Producer-Consumer (for the task queue).

## Key Metrics and Scale Information

The following constraints and scale metrics are explicitly defined in the configuration and code:

*   **Post Batching:** Content synchronization batches posts up to a maximum of **100 posts** per operation.
*   **Heartbeat Threshold:** A remote cluster is considered online if it has sent a ping within the last **5 minutes**.
*   **Sync Delays:** Sync tasks are queued with a minimum delay (e.g., **2 seconds**) after a local change occurs to allow for batching.
*   **User Limits:** The number of users synced per operation is limited by a configurable `MaxUsersPerSync` setting.
*   **Retry Limits:** Failed synchronization tasks are retried up to a maximum number of times defined by `MaxRetries`.


---

## Summary

# Shared Channel Service Overview
