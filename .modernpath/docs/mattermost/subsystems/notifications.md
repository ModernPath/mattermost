# Notifications

## Type

application

## Layer

application

## Responsibilities

- Deliver user-visible notifications: email, mobile push, and in-product flows.
- Queue and throttle push work via `PushNotificationsHub` and integrate with the configured push proxy / MHPNS.
- Respect user and system settings, sessions, and plugin hooks (e.g. `NotificationWillBePushed`).

## Key paths

| Path | Role |
|------|------|
| `server/channels/app/notification.go` | Core notification orchestration |
| `server/channels/app/notification_push.go` | Push pipeline, push proxy HTTP client |
| `server/public/model/push_notification.go` | Push payload types and constants |

## Technologies

Go, HTTP client to push service, email templates under `server/platform/shared` (mail).

## Dependencies

- **Depends on:** [Channels Core](channels-core.md), [Configuration](configuration.md) (`EmailSettings`, etc.).
- **Related capabilities:** [Notifications](../capabilities/notifications.md), [Realtime messaging](../capabilities/realtime-messaging.md).
