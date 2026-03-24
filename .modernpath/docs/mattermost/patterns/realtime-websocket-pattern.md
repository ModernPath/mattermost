# Realtime WebSocket pattern

**Category:** infrastructure

WebSocket handling separates **connection lifecycle** (register/unregister with a hub), **routing** of inbound client actions (`websocket_router`), and **broadcast** of outbound events (hub loop). Events may target a user, a channel, or a single connection.

## Where it appears

- `server/channels/app/platform/web_hub.go` — hub and broadcast
- `server/channels/app/platform/websocket_router.go` — inbound routing

## Related

- Subsystem: [Realtime & WebSockets](../subsystems/realtime-websockets.md)
- Capability: [Realtime messaging](../capabilities/realtime-messaging.md)
