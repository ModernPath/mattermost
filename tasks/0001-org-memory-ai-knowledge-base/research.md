# Research

## Related Code

### Plugin SDK Core

- `server/public/plugin/hooks.go` — Defines the `Hooks` interface with 40+ hook methods. The plugin will implement: `OnActivate`, `OnDeactivate`, `OnConfigurationChange`, `MessageHasBeenPosted`, `MessageHasBeenUpdated`, `MessageHasBeenDeleted`, `FileWillBeUploaded`, `UserHasBeenDeactivated`, `ServeHTTP`, `ExecuteCommand`, `ServeMetrics`, `RunDataRetention`.
- `server/public/plugin/api.go` — ~1581-line API interface with ~150 methods. Key methods for this plugin: `GetInternalMasterDB()`, `KVSet`/`KVGet`/`KVDelete`/`KVList`/`KVSetWithExpiry`, `RegisterCommand`, `GetUser`, `GetPost`, `GetPostThread`, `GetPostsSince`, `GetChannelMember`, `GetChannelMembersForUser`, `HasPermissionToChannel`, `CreatePost`, `SendEphemeralPost`, `GetConfig`, `LoadPluginConfiguration`, `LogDebug`/`LogInfo`/`LogWarn`/`LogError`, `PublishPluginClusterEvent`.
- `server/public/plugin/client.go` — Defines `MattermostPlugin` base struct that all plugins embed. Provides `API` and `Driver` fields. Entry point is `plugin.ClientMain(&Plugin{})`.
- `server/public/plugin/plugintest/api.go` — Mockery-generated mock for the full Plugin API interface. Used in unit tests with testify assertions.

### Plugin API Helpers (pluginapi package)

- `server/public/pluginapi/client.go` — `pluginapi.Client` struct wrapping the raw API into organized services: `Bot`, `Channel`, `Cluster`, `Configuration`, `SlashCommand`, `File`, `KV`, `Log`, `Post`, `Store`, `System`, `Team`, `User`. Created via `pluginapi.NewClient(api, driver)`.
- `server/public/pluginapi/store.go` — `StoreService` with `GetMasterDB()` and `GetReplicaDB()` returning `*sql.DB`. Uses `driver.NewConnector()` to establish connections through the plugin RPC bridge. Also provides `DriverName()` and `Close()`. The plugin imports `_ "github.com/lib/pq"` for PostgreSQL driver registration.
- `server/public/pluginapi/kv.go` — Enhanced KV store wrapper with `Set(key, value, ...options)`, `Get(key, &dest)` (auto-unmarshal), `Delete`, `ListKeys` (with prefix filtering via `WithPrefix`), and `SetAtomicWithRetries` for optimistic locking. `KVSetOption` includes `SetAtomic(oldValue)` and `SetExpiry(ttl)`.

### Cluster Scheduling (pluginapi/cluster package)

- `server/public/pluginapi/cluster/job_once_scheduler.go` — `JobOnceScheduler` for one-time scheduled jobs. Singleton via `GetJobOnceScheduler(pluginAPI)`. Methods: `SetCallback(func(key string, props any))`, `Start()`, `ScheduleOnce(key, runAt, props)`, `Cancel(key)`, `ListScheduledJobs()`. Props must be JSON-serializable, max 10KB. Jobs persist in KV store with prefix `once_`. Polls DB every 5 minutes for new jobs. Max 3 failures before auto-cancel. Only one cluster node executes a given job.
- `server/public/pluginapi/cluster/job.go` — `Schedule(pluginAPI, key, nextWaitInterval, callback)` for recurring jobs. Returns `*Job` with `Close()` method. Uses KV store with prefix `cron_` to track last execution time. `MakeWaitForInterval(duration)` for fixed intervals. `MakeWaitForRoundedInterval(duration)` for boundary-aligned intervals (e.g., top of the hour). Only one cluster instance runs the callback at a time.
- `server/public/pluginapi/cluster/mutex.go` — `NewMutex(pluginAPI, key)` for distributed locking. `Lock()` blocks with exponential backoff (1s to 5min, ±500ms jitter). `LockWithContext(ctx)` supports cancellation. `Unlock()` releases. TTL is 15 seconds, auto-refreshed every 7.5 seconds while held. Uses KV store with prefix `mutex_`.

### Document Extraction

- `server/platform/services/docextractor/interface.go` — `Extractor` interface: `Match(filename string) bool`, `Extract(filename string, file io.ReadSeeker, maxFileSize int64) (string, error)`, `Name() string`.
- `server/platform/services/docextractor/docextractor.go` — Main entry points: `Extract(logger, filename, reader, settings)` and `ExtractWithExtraExtractors(...)`. Chains extractors in priority order: custom → documentExtractor → pdfExtractor → archiveExtractor → mmPreviewExtractor → plainExtractor (fallback).
- `server/platform/services/docextractor/pdf.go` — PDF extraction via `github.com/ledongthuc/pdf`. Has panic recovery for malicious PDFs.
- `server/platform/services/docextractor/documents.go` — Office docs (.doc, .docx, .pptx, .odt, .html, .rtf) via `code.sajari.com/docconv/v2`. Has panic recovery.
- `server/platform/services/docextractor/plain.go` — Fallback text extractor. Validates first 1024 bytes are UTF-8 text. Match always returns true.
- `server/platform/services/docextractor/archive.go` — Archive extraction (.zip, .rar, .tar.gz, etc.) via `github.com/mholt/archives`. Supports recursive extraction. Has zip bomb protection via `MaxFileSize`.
- `server/channels/app/file.go` — `ExtractContentFromFileInfo()` orchestrates extraction. Runs in buffered goroutine. Truncates output to 1MB. Saves to `FileInfo.Content` field. Controlled by `FileSettings.ExtractContent` config flag.

### pgvector Infrastructure

- `server/docker-compose.pgvector.yml` — Docker Compose override replacing standard postgres image with `pgvector/pgvector:pg13`. Activated by `MM_USE_PGVECTOR=true`.
- `server/Makefile` (lines 233-237, 258-260, 597-607, 663-664, 696-697) — Makefile targets: `run-server-pgvector`, `run-pgvector`, `restart-server-pgvector`. Sets `DOCKER_COMPOSE_OVERRIDE` when `MM_USE_PGVECTOR=true`.
- No existing `CREATE EXTENSION vector` or vector column definitions found in Mattermost core migrations — pgvector is prepared infrastructure but not used by the core server. The plugin must issue `CREATE EXTENSION IF NOT EXISTS vector` itself.

### Database Patterns

- `server/channels/store/sqlstore/store.go` — `SqlStore` with `getQueryBuilder()` returning `sq.StatementBuilderType` configured with `sq.Dollar` placeholder format (PostgreSQL $1, $2). `GetMaster()` returns write connection, `GetReplica()` returns read connection with round-robin load balancing.
- `server/channels/store/sqlstore/bot_store.go` — Reference Squirrel pattern. Pre-builds base select queries in constructor. Uses `getQueryBuilder().Select(...).From(...).Join(...).Where(...).ToSql()`. Writes use `GetMaster().NamedExec()` or `GetMaster().Exec()`. Reads use `GetReplica().Get()` or `GetReplica().Select()`. Errors: `sql.ErrNoRows` → `store.NewErrNotFound()`.
- `server/channels/db/migrations/postgres/` — 88+ numbered migration files (e.g., `000020_create_posts.up.sql`). Pattern: `CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, conditional type changes via `DO $$ ... $$` PL/pgSQL blocks. Indexes: `CREATE INDEX IF NOT EXISTS`. Full-text: `USING gin(to_tsvector('english', ...))`.
- `server/public/model/utils.go` — `NewId()` generates 26-char IDs using custom base32 encoding (`ybndrfg8ejkmcpqxot1uwisza345h769`) of UUID v4. `IsValidId()` checks length=26 and alphanumeric.

### Plugin Database Access

- `server/channels/app/plugin_db_driver.go` — `DriverImpl` wraps database access for plugins. Manages connection pool with `connMap`, transaction tracking with `txMap`, and statement tracking with `stMap`. `ShutdownConns(pluginID)` cleans up all connections when plugin deactivates. Connections are created per-request with query timeout from `SqlSettings.QueryTimeout`.

### Webapp Plugin SDK

- `webapp/channels/src/plugins/registry.ts` — ~1450-line `PluginRegistry` class. Key registration methods: `registerRightHandSidebarComponent({component, title})` returns `{id, showRHSPlugin, hideRHSPlugin, toggleRHSPlugin}`. Also: `registerAppBarComponent()` (icon in app bar that can toggle RHS), `registerChannelHeaderButtonAction()`, `registerPostTypeComponent()`, `registerSlashCommandWillBePostedHook()`, `registerWebSocketEventHandler()`, `registerReconnectHandler()`, `registerReducer()`, `registerCustomRoute()`.
- `webapp/channels/src/plugins/index.ts` — Plugin loading: `window.registerPlugin(id, plugin)` exposed globally. Each plugin's bundle loaded as `<script>` tag. `initialize(registry, store)` called after load. `Client4` available for API calls.
- `webapp/channels/src/plugins/rhs_plugin/rhs_plugin.tsx` — Main RHS panel renderer. Uses `<SearchResultsHeader>` for title bar, then `<Pluggable pluggableName='RightHandSidebarComponent' pluggableId={id} />` to render the registered component.
- `webapp/channels/src/plugins/pluggable/pluggable.tsx` — Universal component renderer. Looks up components from Redux state (`state.plugins.components[pluggableName]`), wraps each in `<PluggableErrorBoundary>`, passes `theme` and `webSocketClient` as props.
- `webapp/channels/src/actions/views/rhs.ts` — Redux actions: `showRHSPlugin(pluggableId)` dispatches `UPDATE_RHS_STATE` with `state: RHSStates.PLUGIN`.
- `webapp/channels/src/selectors/rhs.ts` — Selectors: `getPluggableId(state)`, `getRhsState(state)`. `RHSStates.PLUGIN = 'plugin'`.

### Existing org-memory Plugin Artifacts

- `server/plugins/org-memory/plugin.json` — Existing manifest (v0.1.0, min_server_version 9.5.0). References OpenAI defaults: LLMBaseURL=`https://api.openai.com/v1`, LLMModel=`gpt-4o-mini`, EmbeddingModel=`text-embedding-3-small`, EmbeddingDimensions=1536. These settings need complete replacement for Gemini.
- `server/plugins/org-memory/webapp/dist/main.js` — Compiled webapp bundle. Registers via `window.registerPlugin("org-memory", ...)`. Uses `registerRootComponent` (not RHS) for a floating button + modal dialog. Makes API calls to `/plugins/org-memory/api/v1/query`.
- `server/plugins/org-memory/server/dist/` — Compiled server binaries for darwin-amd64, darwin-arm64, linux-amd64. Source code has been deleted.

### GitHub Plugin (Reference Pattern)

- `server/plugins/github/plugin.json` — Well-structured manifest showing best practices: `server.executables` for 5 platforms, `webapp.bundle_path`, rich `settings_schema` with text, bool, dropdown, generated types. Version 2.6.0, min_server_version 10.7.0.
- `server/plugins/github/` — Directory structure: `assets/` (SVG icons), `server/dist/` (compiled binaries), `webapp/dist/` (compiled JS bundle), `plugin.json`. This is the distribution format — plugins are distributed as `.tar.gz` archives.

## Reuse Opportunities

### pluginapi.Client
The `pluginapi.Client` wraps the raw plugin API into organized services. The plugin should create a `pluginapi.NewClient(p.API, p.Driver)` in `OnActivate` and use it throughout. Specifically:
- `client.Store.GetMasterDB()` for database access (cleaner than raw `p.API.GetInternalMasterDB()`)
- `client.KV.Set/Get/ListKeys` with automatic JSON marshaling and prefix-based listing
- `client.Post.CreatePost/SendEphemeralPost` for bot responses
- `client.Log.Info/Error/Debug` for structured logging
- `client.Configuration.LoadPluginConfiguration` for settings

### pluginapi/cluster Package
Complete distributed coordination library ready to use:
- `GetJobOnceScheduler()` for thread debounce (cancel+reschedule pattern)
- `Schedule()` with `MakeWaitForInterval(1*time.Second)` for the embedding/extraction worker loop
- `Schedule()` with `MakeWaitForRoundedInterval(24*time.Hour)` for daily summary generation
- `NewMutex()` for per-PostId processing deduplication

### docextractor Service
Mattermost already extracts text from uploaded files and stores it in `FileInfo.Content`. The plugin can access this via the Plugin API's `GetFileInfo(fileId)` rather than re-extracting. For files where Content is empty (extraction disabled or failed), the plugin could use `GetFile(fileId)` to get raw bytes and extract independently, but the built-in extraction covers the common cases (PDF, Office docs, plain text, archives).

### Plugin Mock API (plugintest)
`server/public/plugin/plugintest/api.go` provides Mockery-generated mocks for the entire Plugin API. Tests can use `plugintest.API` with testify's `.On()` and `.Return()` for isolated unit testing of all plugin logic without a running Mattermost server.

### model.NewId()
Available at `github.com/mattermost/mattermost/server/public/model` — generates IDs consistent with all Mattermost core tables. No need to implement custom ID generation.

### Squirrel Query Builder
Available at `github.com/mattermost/squirrel` — already a dependency of the Mattermost server. Provides type-safe SQL construction with PostgreSQL dollar-sign placeholders. The plugin should use this for building queries against its custom tables.

### pgvector Docker Infrastructure
`docker-compose.pgvector.yml` and Makefile targets (`run-pgvector`, `run-server-pgvector`) already exist. Development environment setup for pgvector is a one-command change (`MM_USE_PGVECTOR=true make run`).

## Patterns and Conventions

### Plugin Lifecycle Pattern
1. `OnActivate()` — initialize everything: load config, create `pluginapi.Client`, get DB handle, run migrations, start schedulers, register slash commands
2. `OnConfigurationChange()` — reload config into a struct via `API.LoadPluginConfiguration(&config)`, validate, and reconfigure components
3. `OnDeactivate()` — stop all schedulers (`job.Close()`), close DB connections (`client.Store.Close()`), clean up resources
4. Plugin runs as a **separate OS process** communicating via net/rpc (not gRPC). Crash isolation is built-in.

### Database Access Pattern
- Plugins get `*sql.DB` via `pluginapi.Client.Store.GetMasterDB()` (or `GetReplicaDB()` for reads)
- Plugins must manage their own schema — there is no plugin migration framework. Schema creation happens in `OnActivate()` via raw SQL `CREATE TABLE IF NOT EXISTS`
- Mattermost core uses Squirrel for query building, but plugins can use raw SQL or Squirrel independently
- The `lib/pq` PostgreSQL driver is imported by the pluginapi store package
- Query timeout is enforced at the connection level via `SqlSettings.QueryTimeout`
- Plugin connections are tracked and auto-cleaned on deactivation via `DriverImpl.ShutdownConns(pluginID)`

### ID Generation
- All IDs are VARCHAR(26), generated by `model.NewId()` (base32-encoded UUID v4)
- Validation: `model.IsValidId()` checks length=26 and alphanumeric
- Used consistently across Posts.Id, Channels.Id, Users.Id — custom tables must match

### Timestamp Convention
- All timestamps are `BIGINT` storing Unix milliseconds (not seconds, not `TIMESTAMP`)
- Soft delete: `DeleteAt BIGINT DEFAULT 0`, where 0 means active and non-zero means deleted
- Common columns: `CreateAt`, `UpdateAt`, `DeleteAt`

### KV Store Key Patterns
- Plugin KV keys are namespaced per plugin automatically by Mattermost
- Keys prefixed with `mmi_` are reserved for system use
- Cluster package uses prefixes: `mutex_`, `cron_`, `once_`
- KV values are `[]byte` — the `pluginapi.KV.Set/Get` wrapper handles JSON marshal/unmarshal

### Webapp Plugin Pattern
- Plugins register via `window.registerPlugin(pluginId, {initialize, uninitialize})`
- `initialize(registry, store)` receives a `PluginRegistry` instance and the Redux store
- RHS panels: `registry.registerRightHandSidebarComponent({component, title})` returns show/hide/toggle actions
- App bar integration: `registry.registerAppBarComponent({iconUrl, rhsComponent, rhsTitle})` creates an icon that toggles the RHS
- Components receive `theme` (current Mattermost theme) and `webSocketClient` as props
- Custom WebSocket events: `registry.registerWebSocketEventHandler({event, handler})` for `custom_{pluginid}_{eventname}` events
- Custom post types must be prefixed with `custom_`
- Plugin reducers stored at `state['plugins-{pluginid}']`
- API calls to plugin backend: `fetch('/plugins/{pluginid}/api/v1/...')`

### HTTP Routing Pattern
- All requests to `/plugins/{pluginid}/...` are routed to the plugin's `ServeHTTP` hook
- The plugin is responsible for its own path routing (typically using a mux or manual path matching)
- The org-memory plugin uses `/plugins/org-memory/api/v1/query` as its primary endpoint

### Slash Command Pattern
- Register in `OnActivate()`: `API.RegisterCommand(&model.Command{Trigger: "ask", ...})`
- Handle in `ExecuteCommand()`: parse `args.Command`, return `*model.CommandResponse{Text: "..."}` or use `SendEphemeralPost` for private responses
- `args` provides `ChannelId`, `UserId`, `TeamId`, `RootId`, `Command` (full text)

### Error Handling
- Plugin API returns `*model.AppError` (nil on success)
- Store layer: `sql.ErrNoRows` → `store.NewErrNotFound(entity, id)`
- Wrapping: `errors.Wrap(err, "context message")` or `errors.Wrapf(err, "context %s", id)`
- Hook return values: non-empty string from `MessageWillBePosted` rejects the message

### Permission Checking
- `API.HasPermissionToChannel(userID, channelId, permission)` — checks channel-level permission
- `API.GetChannelMember(channelId, userID)` — returns member info or error if not a member
- `API.GetChannelMembersForUser(teamID, userID, page, perPage)` — lists all channel memberships for a user on a team (paginated)
- For RAG permission filtering, the plugin needs to get a user's channel list and only return results from those channels

## Risks and Concerns

### pgvector Extension Installation
Mattermost core does not install or use the pgvector extension. The plugin must execute `CREATE EXTENSION IF NOT EXISTS vector` on activation, which requires the PostgreSQL user to have superuser or `CREATE` privileges on the database. In managed PostgreSQL services (RDS, Cloud SQL), this may require pre-provisioning the extension. The docker-compose override provides a pgvector-capable image, but the extension still needs explicit creation.

### Plugin Process Isolation and Performance
Plugins run as separate OS processes communicating via net/rpc. Every Plugin API call (GetPost, GetChannelMember, KVSet, etc.) crosses a process boundary. For high-throughput operations like permission checking across hundreds of channels, the RPC overhead could be significant. Batch operations (e.g., getting all channel memberships at once via `GetChannelMembersForUser`) should be preferred over individual `GetChannelMember` calls.

### No Plugin Migration Framework
Unlike Mattermost core (which uses numbered migration files with morph), plugins have no built-in migration system. Schema changes in `OnActivate()` using `CREATE TABLE IF NOT EXISTS` work for initial creation, but evolving the schema (adding columns, changing types) requires manual idempotent migration logic. A common pattern is to check column existence before ALTER TABLE.

### KV Store Size Limits
Plugin KV store values have a maximum size (typically 256KB per key). Conversation history for multi-turn RAG sessions must be kept compact. Long conversation histories will need truncation or summarization to stay within limits.

### GetChannelMembersForUser Requires TeamID
The `GetChannelMembersForUser(teamID, userID, page, perPage)` API requires a team ID parameter. For workspaces with multiple teams, the plugin must iterate over teams to get a user's complete channel list. This adds complexity to permission filtering.

### pgvector pg13 Image Version
The docker-compose override uses `pgvector/pgvector:pg13` (PostgreSQL 13). However, `server/channels/store/sqlstore/store.go` sets `minimumRequiredPostgresVersion = 140000` (PostgreSQL 14). This is a version mismatch — the pgvector image should be upgraded to at least pg14 to match the server's minimum requirement.

### Worker Scheduling Coordination
The `JobOnceScheduler` is a singleton — `GetJobOnceScheduler()` returns the same instance on repeated calls. The plugin must set a single callback function that dispatches to different handlers based on the job key. For example, thread debounce jobs and backfill jobs would both go through the same callback and need to be distinguished by key prefix or props.

### Data Retention Hook
The `RunDataRetention(nowTime, batchSize int64) (int64, error)` hook is called during Mattermost's data retention jobs. The plugin should implement this to clean up aged-out knowledge base entries. However, this hook runs synchronously in the retention job — long-running cleanup could block the retention pipeline.

### File Content Access
`ExtractContentFromFileInfo()` stores extracted text in `FileInfo.Content`, but this field may not be exposed through the Plugin API's `GetFileInfo()`. The plugin may need to use `GetFile(fileId)` to get raw bytes and run its own extraction. This needs verification during implementation.

### Webapp Bundle Distribution
The existing org-memory webapp uses `registerRootComponent` (floating button + modal) rather than the proper `registerRightHandSidebarComponent` for RHS integration. The new implementation should use the RHS pattern for a native Mattermost feel, plus `registerAppBarComponent` for the entry point icon.

### Gemini SDK Go Module
The `google.golang.org/genai` Go SDK is an external dependency that needs to be added to the plugin's `go.mod`. Since the plugin is compiled separately from Mattermost core, dependency management is independent. The SDK's version compatibility and transitive dependencies should be verified.
