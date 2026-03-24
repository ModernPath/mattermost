# Patterns

Architectural and implementation patterns used across the codebase. Patterns often span multiple subsystems; see [capabilities/INDEX.md](../capabilities/INDEX.md) for feature-oriented navigation.

| Pattern | Category | Notes |
|---------|----------|--------|
| [Caching](caching.md) | infrastructure | Centralized cache service |
| [Caching (Cache-Aside)](caching-cache-aside.md) | infrastructure | Miss path populates cache |
| [Data Persistence](data-persistence.md) | data | Store abstraction and SQL |
| [Enterprise Search](enterprise-search.md) | infrastructure | ES/OpenSearch backends |
| [File Storage](file-storage.md) | infrastructure | Filestore abstraction |
| [Plugin Pattern](plugin-pattern.md) | integration | Hooks and plugin boundary |
| [Plugin System](plugin-system.md) | integration | Lifecycle and API model |
| [Realtime WebSocket pattern](realtime-websocket-pattern.md) | infrastructure | Hub, broadcast, routing |
| [Service Layer Pattern](service-layer-pattern.md) | infrastructure | api4 ↔ app ↔ store |
| [Store layering](store-layering.md) | data | Retry, cache, search stacks |
| [Strategy Pattern](strategy-pattern.md) | integration | Pluggable implementations |
| [Test Double / Mocking](test-double-mocking.md) | testing | Mocks for tests |
| [Test Doubles / Mock Stores](test-doubles-mock-stores.md) | testing | Store test doubles |
| [User Authentication](user-authentication.md) | infrastructure | Sessions and permissions |
