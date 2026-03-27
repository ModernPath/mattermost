# Org-Memory Plugin - Comprehensive Codebase Overview

## 1. Plugin.go - Main Plugin Struct and Lifecycle

### Plugin Struct Fields
```go
type Plugin struct {
    plugin.MattermostPlugin  // Embeds Mattermost plugin interface
    client *pluginapi.Client  // Pluginapi client for Mattermost services
    config *configuration     // Current config (protected by configLock)
    configLock sync.RWMutex  // Protects concurrent config access
    db *sql.DB               // Master database handle
    
    // AI/Processing Components
    geminiClient GeminiClient      // Gemini AI client (embedding, extraction, summarization)
    circuitBreaker *CircuitBreaker // Circuit breaker for Gemini API (KV store backed)
    rateLimiter *RateLimiter       // Exponential backoff rate limiter (KV store backed)
    
    // Storage
    store Store                    // Knowledge store interface
    enabledTeams map[string]bool   // Cached enabled team IDs (nil = all enabled)
    
    // Job Scheduling
    jobOnceScheduler *cluster.JobOnceScheduler  // One-time job scheduler (debounce, backfill)
    processingJob interface{ Close() error }    // Background worker poll-and-process job
    
    // Metrics & Future Extensions
    workerMetrics WorkerMetrics    // Worker operation metrics (atomic counters)
    summaryScheduler interface{}   // Placeholder for step 011 (channel summaries)
    metricsCollector interface{}   // Placeholder for step 014 (Prometheus)
}
```

### Lifecycle Methods

**OnActivate()** - Initialization sequence:
1. Create pluginapi.Client
2. Load & validate configuration
3. Obtain master DB handle
4. Run schema migrations (pgvector + 7 tables)
5. Obtain replica DB handle (fallback to master if unavailable)
6. Create SQLStore (master + replica)
7. Initialize CircuitBreaker (KV store backed)
8. Initialize RateLimiter (KV store backed)
9. Create GeminiClient
10. Register /ask slash command
11. Cache enabled teams set
12. Initialize JobOnceScheduler (singleton, may reuse existing)
13. Start processing worker with cluster.Schedule (1-second interval)

**OnDeactivate()** - Graceful shutdown:
1. Cancel all pending jobs via jobOnceScheduler
2. Close processing worker (blocks until current item finishes)
3. Close database via store service
4. Log clean shutdown

**OnConfigurationChange()** - Config updates:
1. Load new configuration
2. Validate configuration
3. Check if Gemini client needs reinitialization (API key, models, dimensions)
4. Reinitialize Gemini client if needed (circuit breaker/rate limiter state preserved)
5. Store config and rebuild cached team set

---

## 2. Configuration Struct

```go
type configuration struct {
    GeminiAPIKey string       // Required: Google AI API key
    GeminiModel string        // LLM model for summarization/extraction/RAG
    EmbeddingModel string     // Model for vector embeddings
    EmbeddingDimensions int   // Dimensionality (must match pgvector column)
    
    WorkerPollMs int          // Background worker poll frequency
    ThreadDebounceSeconds int // Inactivity threshold before summarization
    MaxChunksPerPost int      // Max text chunks per post
    SkipBotPosts bool         // Filter bot messages from processing
    EnableForTeams string     // Comma-separated team IDs (empty = all)
    DailySummaryHour int      // Hour of day (0-23) for channel summaries (step 011)
}

// Validate() - Ensures GeminiAPIKey is present
// TeamIDSet() - Parses EnableForTeams into map for O(1) lookup
// IsTeamEnabled(teamID) - Checks if team is enabled
```

---

## 3. Store Interface & SQLStore Implementation

### Top-Level Store Interface Groups Subsystems
```go
type Store interface {
    Embedding() EmbeddingStore
    Extraction() ExtractionStore
    ThreadSummary() ThreadSummaryStore
    ChannelSummary() ChannelSummaryStore
    EntityMention() EntityMentionStore
    ProcessingLog() ProcessingLogStore
    QueryLog() QueryLogStore
    DataRetention() DataRetentionStore
}
```

### Key Store Methods by Domain

**EmbeddingStore**
- Save(embeddings []*Embedding) - Batch insert
- DeleteByPostID(postID) - Hard delete
- SoftDeleteByPostID(postID, deleteAt) - Soft delete
- SearchByVector(vector []float32, channelIDs []string, limit int) - pgvector similarity search

**ExtractionStore**
- Save(extractions []*Extraction) - Batch insert
- GetByID(id) - Single extraction
- List(channelID, extractionType, offset, limit) - Paginated query
- UpdateContent(id, content, editorUserID, updateAt) - Manual edits
- SoftDeleteByPostID/DeleteByPostID

**ThreadSummaryStore**
- Upsert(summary *ThreadSummary) - Insert or update per RootId
- GetByRootID(rootID) - Single thread summary
- ListByChannelIDInWindow(channelID, windowStart, windowEnd) - Time-windowed queries

**ChannelSummaryStore**
- Save(summary *ChannelSummary) - Insert
- GetLatest(channelID, summaryType) - Most recent
- List(channelID, summaryType) - All summaries for channel

**EntityMentionStore**
- Save(mentions []*EntityMention) - Batch insert
- GetEntityTimeline(entityName, channelIDs, offset, limit) - Cross-channel entity links
- DeleteByPostID

**ProcessingLogStore** - Work queue with retry logic
- Create(entry) - Idempotent insert (skip if exists)
- Upsert(entry) - Insert or reset existing to "pending"
- UpdateStatus(id, status, errorMessage, completeAt) - Status transitions
- IncrementRetry(id) - Increment retry counter
- ListPending(limit) - Get pending items ordered by ScheduleAt
- FindStale(thresholdMs) - Items stuck in "processing" > threshold
- ResetStale(thresholdMs) - Reset stale items to "pending"
- MarkCompleteByPostID(postID, completeAt) - Mark entries complete (post deletion)
- GetStats() - Status counts

**QueryLogStore** - Audit trail
- Insert(entry) - Log query execution
- GetStats() - Total query count and average latency

**DataRetentionStore** - Batch cleanup
- DeleteBefore(beforeTimestamp, batchSize) - Delete aged data from all tables

### SQLStore Implementation
- Uses Squirrel query builder (SQL injection safe)
- Master DB for writes, Replica DB for reads
- Atomic operations via KV store with SetAtomicWithRetries for state management

---

## 4. Gemini Client Interface & Implementation

### GeminiClient Interface
```go
type GeminiClient interface {
    // Embedding generation with L2 normalization
    GenerateEmbedding(ctx, text) ([]float32, error)
    
    // Knowledge extraction from post/conversation
    ExtractKnowledge(ctx, conversationText) (*ExtractionResult, error)
    
    // Combined thread summarization + extraction
    SummarizeAndExtract(ctx, threadText) (*ThreadSummaryResult, error)
    
    // RAG answer synthesis with citations
    SynthesizeAnswer(ctx, query, passages, conversationHistory) (*SynthesisResult, error)
}
```

### Gemini Client Internals
```go
type geminiClient struct {
    sdkClient *genai.Client         // google.golang.org/genai SDK
    embeddingModel string            // e.g., "gemini-embedding-001"
    llmModel string                  // e.g., "gemini-2.5-flash"
    embeddingDimensions int
    circuitBreaker *CircuitBreaker
    rateLimiter *RateLimiter
}
```

### Key Methods & Patterns

**GenerateEmbedding()**
- Checks resilience gates (circuit breaker + rate limiter)
- 30-second timeout
- Calls Models.EmbedContent with OutputDimensionality
- L2-normalizes the output vector
- Records success/failure with resilience components

**ExtractKnowledge()**
- Extracts decisions, action items, topics from conversation
- Returns JSON with items array
- Each item has: type, content, confidence, assignee (optional), source_post_id (optional)
- Filters valid extraction types

**SummarizeAndExtract()**
- Combined operation for thread summarization
- Returns summary text, key_takeaways array, and items array
- Handles empty/unparseable responses gracefully

**SynthesizeAnswer()**
- RAG synthesis: combines query with context passages + conversation history
- Builds system prompt emphasizing citation format [N]
- Adds previous turns to multi-turn conversation context
- Returns answer with inline citations

### Error Handling
- classifyError() categorizes errors: RateLimit, Retryable, NonRetryable
- handleError() updates resilience state accordingly
- handleSuccess() resets rate limiter and circuit breaker state

### Timeouts
- embeddingTimeout = 30 seconds
- llmTimeout = 60 seconds (for extraction, summarization, synthesis)

---

## 5. Processing Worker (worker.go)

### Pattern: cluster.Schedule
```go
processingJob, err := cluster.Schedule(
    p.API,
    "org_memory_processing_worker",           // Unique job name
    cluster.MakeWaitForInterval(1*time.Second), // Poll frequency
    p.workerCallback,                         // Callback function
)
```
- Only one instance runs across the cluster at a time
- Callback invoked on each poll cycle
- Gracefully shutdown with Close()

### Worker Metrics (Atomic Counters)
```go
type WorkerMetrics struct {
    EmbedProcessed int64
    ExtractProcessed int64
    EmbedFailed int64
    ExtractFailed int64
    EmbedPermanentErrors int64
    ExtractPermanentErrors int64
    StaleRecovered int64
    LastQueueDepth int64
    TotalEmbedProcessingTimeMs int64
    TotalExtractProcessingTimeMs int64
}
```

### workerCallback() Main Loop
1. Check circuit breaker (skip cycle if open)
2. Query pending items (batch size = 10)
3. Track queue depth metric
4. Return immediately if empty (also check for stale recovery)
5. Process each item sequentially
   - Return if circuit breaker trips mid-batch
6. Recover stale items after batch

### processItem() Per-Item Flow
1. Panic recovery (don't crash worker loop)
2. Acquire per-post distributed mutex (2-second timeout via KV store)
3. Transition status to "processing"
4. Route by job type:
   - "embed" → handleEmbedJob()
   - "extract" → handleExtractJob()
5. Handle result:
   - If ErrCircuitOpen: return to pending, signal stop
   - If other error: call handleItemFailure()
   - If success: mark complete, update metrics
6. Log completion

### handleItemFailure() Retry Logic
- Increment retry count
- If forceError OR retryCount >= 3 (max retries): mark as "error" (permanent)
- Otherwise: return to "pending" for retry

### handleEmbedJob() - Vector Embedding
1. Determine content source:
   - Post: fetch post.Message
   - File: fetch file text content (3 sources: FileInfo.Content, KV pre-extracted, raw bytes)
   - Summary: fetch ThreadSummary.Summary
2. Chunk content (MaxChunksPerPost, TargetChunkTokens, OverlapPercent)
3. Generate embeddings for each chunk
4. Delete previous embeddings (for reprocessing after edits)
5. Store new embeddings
6. Return nil on success

### handleExtractJob() - Knowledge Extraction
1. Fetch post from Mattermost
2. Prepare conversation context:
   - Include thread context (up to 5 recent messages before current post)
3. Call Gemini extraction
4. Delete previous extractions and entity mentions
5. Store new extractions
6. Extract named entities (person, topic)
7. Store entity mentions

### recoverStaleItems() - Detect & Recover Stuck Items
- Find items in "processing" status > 5 minutes old
- For each stale item:
  - Increment retry count
  - If >= max retries: mark as permanent error
  - Otherwise: reset to "pending"
  - Update metric

### Helper: clusterMutex (Custom Implementation)
- KV store atomic CAS-based mutex (instead of cluster.Mutex)
- LockWithContext() with context deadline support
- Refresh goroutine (7.5-second refresh, 15-second TTL)
- Unlock() stops refresh and deletes key

---

## 6. Debounce Handler (debounce.go)

### Pattern: JobOnceScheduler for Thread Debounce
- Key prefix: "debounce:"
- Scheduled via scheduleDebounce() after every message/edit in a thread
- One-time job per thread root (cancel & reschedule on new message)

### handleDebounceJob() - Thread Summarization & Extraction
1. Parse job key/props (rootID, channelID, retryCount)
2. Validate root post still exists
3. Fetch full thread (PostList)
4. Filter eligible posts (no bots, no system messages)
5. Check thread size (skip if < 2 eligible posts)
6. Enrich posts with usernames (cached within call)
7. Route by thread size:
   - < 100 posts: Direct SummarizeAndExtract() call
   - >= 100 posts: Map-reduce approach (split into 50-post groups, summarize each, synthesize final)
8. Handle Gemini errors: reschedule with incremented retry (max 3 retries, 60-second delay)
9. Store thread summary
10. Store thread extractions and entity mentions
11. Queue unprocessed individual post embeddings (idempotent create)
12. Create summary processing entry (source type "summary")
13. Publish WebSocket event "thread_summary_ready"

### Key Constants
- largeThreadThreshold = 100 posts
- mapReduceGroupSize = 50 posts per group
- debounceMaxRetries = 3
- debounceRetryDelaySeconds = 60

### Map-Reduce for Large Threads
1. Map phase: Summarize each group (parallel possible, currently sequential)
2. Reduce phase: Synthesize group summaries into final summary
3. Merge extraction items from all groups

---

## 7. Circuit Breaker Pattern

### Implementation
```go
type CircuitBreaker struct {
    kv *pluginapi.KVService  // KV store for cluster-wide state
}

type CircuitBreakerState struct {
    State CircuitState       // closed, open, half_open
    ConsecutiveFailures int
    LastStateChangeAt int64  // Unix millis
}
```

### Constants
- circuitBreakerFailureThreshold = 5 consecutive failures
- circuitBreakerOpenDuration = 30 seconds

### State Machine
1. **Closed** (normal): Requests pass through
   - On failure: increment counter, open if >= 5
   - On success: reset counter to 0

2. **Open** (tripped): Reject all requests immediately (return ErrCircuitOpen)
   - After 30 seconds: transition to half-open
   - On success (testing): close
   - On failure (testing): re-open

3. **Half-Open** (recovery testing): Allow one request through
   - On success: transition to closed
   - On failure: re-open immediately

### Methods
- AllowRequest() - Check if request should proceed
- RecordSuccess() - Reset to closed
- RecordFailure() - Increment counter, potentially open/re-open
- GetState() - Read current state

---

## 8. Rate Limiter Pattern

### Implementation
```go
type RateLimiter struct {
    kv *pluginapi.KVService
}

type RateLimiterState struct {
    NextAllowedAt int64     // Unix millis until next request allowed
    CurrentBackoffMs int64  // Current backoff duration
}
```

### Exponential Backoff Strategy
- Initial backoff: 1 second
- Doubling on each consecutive 429: 1s → 2s → 4s → ... → 60s (max)
- Jitter: ±20% to prevent thundering herd

### Methods
- AllowRequest() - Check if within backoff window (return ErrRateLimited if yes)
- RecordRateLimit() - Double backoff, calculate NextAllowedAt with jitter
- RecordSuccess() - Reset state (NextAllowedAt=0, CurrentBackoffMs=0)
- GetState() - Read current state

---

## 9. Event Hooks (hooks.go)

### MessageHasBeenPosted
1. Eligibility check (ShouldProcessMessage)
2. Team enablement check
3. Create processing log entry (embed, post source type)
4. Trigger thread debounce (scheduleDebounce)
5. Process file attachments

### MessageHasBeenUpdated
1. Eligibility check
2. Team enablement check
3. Check if message content actually changed
4. Upsert processing log (resets complete → pending)
5. Re-trigger thread debounce

### MessageHasBeenDeleted
1. Manage debounce timers:
   - Root post deleted: cancel debounce
   - Reply deleted: reschedule debounce for parent thread
2. Clean up embeddings, extractions, entity mentions
3. Mark processing log entries as complete
4. Clean up file-related data

### FileWillBeUploaded
1. Size guard (max 10MB)
2. Extension guard (only supported text types)
3. Read file content
4. Validate UTF-8
5. Store in KV store (10-minute TTL) for later use
6. Never reject/modify upload

### UserHasBeenDeactivated
1. Delete all conversation sessions (multi-turn) for user
2. Preserve all knowledge base content

### dispatchScheduledJob()
- Routes scheduled jobs by key prefix:
  - "debounce:" → handleDebounceJob()
  - "backfill:" → (step 017, not implemented yet)

---

## 10. Models.go - Data Structures

### Embedding
- PostID, ChannelID, SourceType (post/file/summary)
- ChunkIndex, ContentSnapshot
- Embedding ([]float32), CreateAt, DeleteAt

### Extraction
- PostID, ChannelID, ExtractionType (decision/action_item/topic)
- Content, Metadata (JSON with assignee, confidence, source_post_id)
- IsEdited, EditorUserID, CreateAt, UpdateAt, DeleteAt

### ThreadSummary
- RootID, ChannelID
- Summary, KeyTakeaways (JSON array)
- ModelVersion, LastActivityAt, UpdateAt

### ChannelSummary
- ID, ChannelID, SummaryType
- Summary, WindowStart, WindowEnd
- CreateAt

### EntityMention
- EntityName, EntityType (person/topic)
- PostID, ChannelID, ExtractionID
- CreateAt

### ProcessingLogEntry
- PostID, JobType (embed/extract), SourceType (post/file/summary)
- Status (pending/processing/complete/error)
- ScheduleAt, ErrorMessage, RetryCount
- CreateAt, CompleteAt

---

## Key Architectural Insights

1. **Cluster-Wide Resilience**: Circuit breaker and rate limiter state stored in KV store
2. **One-Time Jobs**: Thread debounce uses JobOnceScheduler (singleton), cancel & reschedule on activity
3. **Work Queue Pattern**: Processing log with status tracking, retries, stale recovery
4. **Thread-Safe Config**: RWMutex protects config and team set during live updates
5. **Graceful Degradation**: Fail-open for circuit breaker/rate limiter if KV read fails
6. **Panic Recovery**: Both worker loop and debounce handler recover from panics
7. **Map-Reduce for Scale**: Large threads (>100 posts) use group summarization
8. **Source-Aware Processing**: Embeddings can be from posts, files, or summaries
9. **Entity Linking**: Extractions create entity mentions for cross-channel search
10. **Mutex Pattern**: Custom KV-based distributed mutex with refresh goroutine
