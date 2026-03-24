# Realtime messaging

**Category:** infrastructure

Delivers live updates to clients over WebSockets: posts, typing, presence, and system events. Server-side fan-out is implemented via **hubs** that broadcast `WebSocketEvent` messages to the appropriate `WebConn` instances.

## Subsystems

- [Realtime & WebSockets](../subsystems/realtime-websockets.md)
- [Channels Core](../subsystems/channels-core.md) (event producers)
- [Web client](../subsystems/web-client.md) (consumer)

## Key paths

- `server/channels/app/platform/web_hub.go`
- `server/channels/app/platform/websocket_router.go`
