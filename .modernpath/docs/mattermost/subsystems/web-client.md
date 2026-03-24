# Web client (Channels UI)

## Type

presentation

## Layer

interface / client

## Responsibilities

- Render the primary product UI: channels, threads, system console, and integrations surface.
- Manage client state (Redux and related stores), routing, and WebSocket-driven updates.
- Host client-side plugin extension points and pluggable UI components.
- Consume API v4 and WebSocket events from the Mattermost server.

## Key paths

| Path | Role |
|------|------|
| `webapp/channels/` | Main React application, components, stores, entry points |
| `webapp/platform/` | Shared packages: `platform-client`, `mattermost-redux`, components, types |

## Technologies

TypeScript, React, Redux (see `webapp/package.json` and package workspaces).

## Dependencies

- **Depends on:** [Channels Core](channels-core.md) (HTTP + WS), [REST API](../capabilities/rest-api.md) capability.
- **Related:** [Realtime & WebSockets](realtime-websockets.md) for behavior mirrored on the wire.
