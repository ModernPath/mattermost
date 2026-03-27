# Org-Memory Plugin Build System

## Key Build Details
- Plugin source lives at `server/plugins/org-memory/`
- Go server source is in `server/plugins/org-memory/server/` with its own `go.mod`
- **CRITICAL**: Must set `GOWORK=off` when building the plugin because the parent `server/go.work` workspace interferes. The plugin has its own separate module.
- Go module path: `github.com/mattermost/mattermost-plugin-org-memory/server`
- The mattermost public SDK is imported as `github.com/mattermost/mattermost/server/public`
- Google AI SDK is imported as `google.golang.org/genai`
- Webapp uses webpack, React/ReactDOM are externals (provided by Mattermost window globals)
- `@mattermost/types` npm package has stale peer dep on TypeScript ^4.3 — we skip it and use inline types
- The `make verify` target builds everything and checks all artifacts exist
- Cross-compilation uses GOOS/GOARCH with 5 targets: darwin-amd64, darwin-arm64, linux-amd64, linux-arm64, windows-amd64

## Plugin Registration
- Webapp entry point calls `window.registerPlugin('org-memory', new OrgMemoryPlugin())`
- Plugin class needs `initialize(registry, store)` and `uninitialize()` methods
- Server plugin struct embeds `plugin.MattermostPlugin` and main calls `plugin.ClientMain(&Plugin{})`
