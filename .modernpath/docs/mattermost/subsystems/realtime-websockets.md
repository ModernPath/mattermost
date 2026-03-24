# Realtime & WebSockets

## Type

application / infrastructure

## Layer

application (real-time delivery)

## Responsibilities

- Maintain WebSocket connections (`WebConn`), authenticate sessions, and route client messages.
- Run one or more **hubs** that broadcast `WebSocketEvent` payloads to the right connections (user/channel scoped).
- Apply backpressure and connection lifecycle (register, unregister, slow-client handling).
- Coordinate with clustering for cross-node fan-out where configured.

## Key paths

| Path | Role |
|------|------|
| `server/channels/app/platform/web_hub.go` | Hub implementation, broadcast loop |
| `server/channels/app/platform/websocket_router.go` | Client message routing, auth challenge |
| `server/channels/wsapi/` | WebSocket API wiring |

## Technologies

Go, Gorilla WebSocket (via project dependencies), `model.WebSocketEvent` in `server/public/model`.

## Dependencies

- **Depends on:** [Platform Services](platform-services.md) (`PlatformService`), session and auth from [Channels Core](channels-core.md).
- **Used by:** [Web client](web-client.md) and mobile clients over the same protocol.
