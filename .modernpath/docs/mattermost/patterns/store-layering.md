# Store layering

**Category:** data

The data access stack composes **interfaces** implemented by SQL stores, often wrapped by **retry**, **cache**, and **search** layers. Requests flow top-down; cache invalidation and indexing hook into the same boundaries.

## Where it appears

- `server/channels/store` — store interfaces and layering
- Search indexing: [Enterprise Search](enterprise-search.md), [Data Persistence](data-persistence.md)

## Conformance notes

- Prefer the exported `Store` interface over concrete SQL types from higher layers.
- Cache-aside behavior is described in [caching-cache-aside](caching-cache-aside.md).
