# Notifications

**Category:** infrastructure

Coordinates email, mobile push (via push proxy / MHPNS), and related delivery paths. Honors user preferences, sessions, and plugin hooks that can modify or cancel notifications.

## Subsystems

- [Notifications](../subsystems/notifications.md)
- [Channels Core](../subsystems/channels-core.md)
- [Public model & plugin SDK](../subsystems/public-model-plugin-sdk.md) (payload types)

## Key paths

- `server/channels/app/notification.go`
- `server/channels/app/notification_push.go`
