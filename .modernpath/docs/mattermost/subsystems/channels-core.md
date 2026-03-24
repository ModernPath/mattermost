# Channels Core

Contains the primary business logic, API v4 handlers, web controllers, and WebSocket interfaces for the application's core features like users, teams, and posts.

## Type
business logic

## Layer
application

## Responsibilities
- Manage the complete lifecycle of channels (creation, updates, deletion, and archiving).
- Handle complex user-channel relationships, memberships, and permissions.
- Expose versioned REST APIs and WebSocket endpoints for client interactions.
- Integrate with search engines (OpenSearch/Elasticsearch) for message indexing and retrieval.
- Coordinate with remote clusters and background jobs for data synchronization and notifications.

## Key paths

| Path | Role |
|------|------|
| `server/channels/api4/` | REST API v4 routes and handlers |
| `server/channels/app/` | Core application logic, services, notification orchestration |
| `server/channels/web/` | Web server glue for product HTTP |
| `server/channels/wsapi/` | WebSocket API wiring |

## Technologies

Go, Gorilla Mux (router), internal `model` types from `server/public/model`.

## See also

- [Realtime & WebSockets](realtime-websockets.md) (WebSocket hub and routing)
- [Web client](web-client.md) (primary consumer of API + WS)
