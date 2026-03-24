# Use Cases: server/channels/app/platform

**Tier:** module
**Angle:** use_cases
**Target:** `server/channels/app/platform`

---

This documentation describes the user workflows and business processes managed by the `server/channels/app/platform` module. This module serves as the core infrastructure orchestrator for the Mattermost platform.

## Overview
The Platform module manages the foundational workflows required for a multi-user, real-time communication system. It handles the lifecycle of enterprise licensing, real-time WebSocket communication, user session security, presence tracking, and system-wide diagnostic reporting.

## User Roles and Personas
Based on the code, the following roles interact with the system:
- **System Administrator**: Responsible for license management, configuration updates, generating support packets, and monitoring system metrics.
- **End User**: Interacts with the system via real-time messaging, manages their own presence status, and maintains active sessions across devices.
- **Guest User**: A restricted user role whose session properties are specifically managed during promotion or demotion.
- **Remote Cluster/User**: Represents external Mattermost instances participating in shared channel synchronization.

## Key User Journeys and Workflows

### 1. Enterprise License Lifecycle Management
Administrators manage the platform's capabilities through license operations.
- **Loading a License**: The system attempts to load a license from the `MM_LICENSE` environment variable (highest precedence), followed by disk or the database (`LoadLicense`).
- **Validating Seat Limits**: When saving a license, the system calculates the "effective user count" (total users minus single-channel guests). The process fails if this count exceeds the licensed seats (`SaveLicense`).
- **Service Reconfiguration**: Upon a successful license update, the system automatically stops and restarts background job workers and schedulers to align with the new license capabilities.
- **Elasticsearch Integration**: The search engine lifecycle is tied to the license; it automatically stops if an enterprise license is removed and starts when one is added (`searchengine.go`).

### 2. Real-time Communication & Connection Reliability
Users rely on WebSockets for instantaneous message delivery and status updates.
- **Connection Establishment**: Users connect via WebSockets, which are sharded across multiple "Hubs" (based on CPU count) to ensure performance (`web_hub.go`).
- **Lossless Reconnection**: If a user's network drops, the system utilizes a "dead queue" (circular buffer). Upon reconnection with a valid `Connection ID` and `Sequence Number`, the system drains the missed messages from the buffer to the client, ensuring no data loss (`web_conn.go`, `websocket_reliable.go`).
- **Authentication Challenge**: Unauthenticated connections are restricted to an `authentication_challenge` action. Successful authentication transitions the user to an "online" status and updates their activity timestamp (`websocket_router.go`).

### 3. User Presence and Status Management
Users communicate their availability through the status system.
- **Automatic vs. Manual Status**: Users can manually set their status (e.g., Online, Away, DND). Manual statuses take precedence and cannot be overridden by automatic system updates unless a "force" flag is used (`status.go`).
- **DND (Do Not Disturb) Precision**: When a user sets a DND end time, the system automatically truncates the time to the nearest minute, removing seconds for consistency (`status_test.go`).
- **Activity Tracking**: The system tracks "Last Activity" but only updates the database if the time elapsed exceeds the `SessionActivityTimeout` to optimize performance.

### 4. Session and Security Workflows
- **Device-Specific Revocation**: Users or admins can revoke sessions for a specific `DeviceId`, allowing a user to log out of a lost phone while remaining logged in on their desktop (`session.go`).
- **Guest Promotion/Demotion**: When an administrator changes a user's role (e.g., from Guest to User), the system iterates through all active sessions for that user and updates the `IsGuest` property and associated roles in real-time (`session_test.go`).
- **Global Revocation**: In security scenarios, administrators can revoke all sessions for all users across the entire system.

### 5. Shared Channel Synchronization
Shared channels allow users to communicate across different Mattermost installations.
- **Content Sync**: When a user posts a message or reaction in a shared channel, the `SharedChannelSyncHandler` intercepts the WebSocket event and triggers a synchronization task to propagate the content to remote clusters.
- **Automated Invitations**: Remote clusters can be automatically invited to Direct Message (DM) or Group Message (GM) channels if the `AutoShareDMs` configuration is enabled.

### 6. System Troubleshooting (Support Packet)
Administrators can generate a diagnostic bundle for troubleshooting.
- **Packet Generation**: The system gathers system metadata (Database, LDAP, SAML, Elasticsearch status), sanitizes the configuration to remove secrets, and captures runtime profiles (CPU, Heap, Goroutines) into a downloadable archive (`support_packet.go`).

## Business Process Flows

### Server "Busy" Mode
The system implements a "Busy" state to protect server health during high load or maintenance.
- **Activation**: When set to "Busy" (minimum 1 second), the system disables non-critical services.
- **Cluster Propagation**: The busy state is synchronized across all nodes in a cluster to ensure consistent behavior.
- **Broadcast Suppression**: While the server is busy, non-essential WebSocket broadcasts (like status changes) are suppressed to reduce load (`status.go`).

### Feature Flag Synchronization
- **Leader-Based Sync**: In a clustered environment, only the designated "Leader" node polls the external management service (e.g., Split.io) for feature flag updates.
- **Dynamic Update**: If flag values change, the leader updates the global configuration, which then triggers a cluster-wide synchronization message to all other nodes (`feature_flags.go`).

## Access Control Scenarios
- **Read-Only Config**: If the configuration store is set to read-only, the `UpdateConfig` workflow is blocked.
- **License Gating**: Database read replicas and search replicas are only utilized if a valid enterprise license is active; otherwise, all traffic is routed to the master database (`service_test.go`).
- **Authentication Wall**: The `WebSocketRouter` blocks all actions except authentication for any connection that has not yet established a valid session.

## Edge Cases and Error Handling
- **Thundering Herd Prevention**: During the "First User Account" check (used during initial setup), the system uses a synchronization mechanism to prevent multiple concurrent requests from overwhelming the database (`config_test.go`).
- **Legacy Key Support**: When retrieving plugin data (KV Store), the system checks for legacy hashed keys to support data migrated from versions prior to v5.6 (`cluster.go`).
- **Partial Support Packet**: If a specific diagnostic (like a log file) cannot be read, the system aggregates the error but continues to generate the rest of the support packet rather than failing the entire request.


---

## Summary

This documentation describes the user workflows and business processes managed by the `server/channels/app/platform` module. This module serves as the core infrastructure orchestrator for the Mattermost platform.
