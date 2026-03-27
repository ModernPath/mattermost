# Org-Memory Plugin Testing Patterns

## Mock API for Plugin Tests
- Use `plugintest.API` (from `server/public/plugin/plugintest`) for mocking the plugin API
- Use `plugintest.NewDriver(t)` for mocking the database driver
- Use `pluginapi.NewClient(api, driver)` (NOT `plugintest.NewClient`) to create a client with mocks

## LoadPluginConfiguration Mock Pattern
The mock's `LoadPluginConfiguration` checks if the return value is `func(interface{}) error` and calls it with the dest argument:
```go
func mockLoadPluginConfiguration(cfg *configuration) func(dest interface{}) error {
    return func(dest interface{}) error {
        data, _ := json.Marshal(cfg)
        return json.Unmarshal(data, dest)
    }
}
api.On("LoadPluginConfiguration", mock.AnythingOfType("*main.configuration")).
    Return(mockLoadPluginConfiguration(cfg))
```

## GetMasterDB Mock Pattern
To mock `client.Store.GetMasterDB()`:
```go
driver.On("Conn", true).Return("conn-1", nil)
driver.On("ConnPing", "conn-1").Return(nil)
```
To make it fail: `driver.On("Conn", true).Return("", fmt.Errorf("connection refused"))`

## Mock Expectations Tips
- Use `.Maybe()` for expectations that may or may not be called (e.g., `GetConfig`, `GetServerVersion`, logging)
- `RegisterCommand` returns `error` (not `*model.AppError`) through the pluginapi layer
- `LogInfo`, `LogError`, `LogWarn` take variadic args — mock with `mock.Anything` for each arg
- `SetAPI(api)` and `SetDriver(driver)` are methods on `plugin.MattermostPlugin`

## Key Plugin Lifecycle Facts
- `OnConfigurationChange` is called BEFORE `OnActivate` on startup
- During that first call, `p.client` is nil, so must use `p.API.LoadPluginConfiguration` directly
- `pluginapi.NewClient` must be created exactly once per plugin instance in OnActivate
- `OnDeactivate` must handle partial initialization (nil checks on all resources)
