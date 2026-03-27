# Step 013: Data Retention and Lifecycle Cleanup

## What Was Implemented
- `RunDataRetention(nowTime, batchSize int64) (int64, error)` hook on the Plugin struct
- 7 new `DataRetentionStore` interface methods (replaced the old `DeleteBefore` method)
- Batch budget distribution algorithm that proportionally allocates across 7 cleanup operations with rollover

## DataRetentionStore Interface Methods
1. `DeleteOrphanedEmbeddings(limit int)` - LEFT JOIN Posts, WHERE p.Id IS NULL
2. `DeleteOrphanedExtractions(limit int)` - Same pattern
3. `DeleteOrphanedEntityMentions(limit int)` - Same pattern
4. `DeleteOrphanedThreadSummaries(limit int)` - Uses RootId instead of Id as PK
5. `DeleteAgedChannelSummaries(dailyCutoff, weeklyCutoff int64, limit int)` - Daily >90d, Weekly >365d by WindowEnd
6. `DeleteCompletedProcessingLogs(cutoff int64, limit int)` - Only "complete"/"error" status, >30d
7. `DeleteAgedQueryLogs(cutoff int64, limit int)` - All entries >90d

## Key Design Decisions
- **Batch budget distribution**: `remaining / opsLeft` gives proportional allocation with rollover
- **Orphan detection via LEFT JOIN**: `LEFT JOIN Posts p ON e.PostId = p.Id WHERE p.Id IS NULL`
- **Subquery batch pattern**: `DELETE FROM table WHERE Id IN (SELECT Id FROM table WHERE cond LIMIT $1)`
- **Retention constants are compile-time**: Not user-configurable (90d daily, 365d weekly, 30d processing, 90d query)

## Files Modified
- `store.go` - Replaced DataRetentionStore interface (7 methods instead of 1)
- `sqlstore.go` - Replaced implementation section with 7 new methods
- `hooks.go` - Added RunDataRetention hook + retention constants
- `worker_test.go` - Updated mockDataRetentionStore to match new interface
- `data_retention_test.go` - New test file with 25 tests

## Build/Test
- `GOWORK=off go vet .` and `GOWORK=off go build .` from `/server/plugins/org-memory/server/`
- `GOWORK=off go test -count=1 .` runs all tests
- go.work is at `/server/go.work` which doesn't include the plugin, so GOWORK=off is required
