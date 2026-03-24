# Data Access Layer

Handles data persistence, caching, and retrieval. Includes SQL store implementations, search layers, and local cache layers.

## Type
data

## Layer
persistence

## Responsibilities
- Define and implement interfaces for data access (Repository pattern) to abstract database specifics.
- Manage database connection logic, including read/write splitting (Master vs. Replica) via context propagation.
- Implement cross-cutting concerns such as local caching, retries, and operation timing using generated decorator layers.
- Provide concrete SQL implementations using query builders (Squirrel) and database wrappers (sqlx).
- Support testing and schema introspection through mock generation and schema dumping utilities.

## Key paths

| Path | Role |
|------|------|
| `server/channels/store/` | Store interfaces and layer composition |
| `server/channels/store/sqlstore/` | SQL implementations |
| `server/channels/store/localcachelayer/` | Local cache decorator |
| `server/channels/store/searchlayer/` | Delegates search to ES/OpenSearch when configured |
| `server/channels/store/retrylayer/` | Retry wrapper |
| `server/channels/store/storetest/` | Mocks and test helpers |

## Technologies

Go, sqlx, Squirrel (query building), PostgreSQL (primary).

## See also

- [Store layering](../patterns/store-layering.md)
- [Patterns: data persistence](../patterns/data-persistence.md)
