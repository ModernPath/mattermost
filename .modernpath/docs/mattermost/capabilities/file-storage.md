# File Storage

**Category:** infrastructure

Manages file uploads, storage, and metadata retrieval for posts and attachments.

## Implementations

### Data Access Layer

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## File Storage in Data Access Layer

### `server/channels/store/localcachelayer/file_info_layer.go`
To provide a caching layer for file information store operations, improving performance by reducing database access.

**Key functions:** `handleClusterInvalidateFileInfo`, `GetForPost`, `GetByIds`, `ClearCaches`, `InvalidateFileInfosForPostCache`

### `server/channels/store/searchlayer/file_info_layer.go`
To synchronize file metadata and content with search engines and provide search-enabled file retrieval.

**Key functions:** `SearchFileInfoStore.indexFile`, `SearchFileInfoStore.deleteFileIndex`, `SearchFileInfoStore.deleteFileIndexForUser`, `SearchFileInfoStore.deleteFileIndexForPost`, `SearchFileInfoStore.deleteFileIndexBatch`

### `server/channels/store/sqlstore/draft_store.go`
To provide CRUD operations and maintenance tasks for user drafts in the SQL database.

**Key functions:** `newSqlDraftStore`, `draftSliceColumns`, `draftToSlice`, `SqlDraftStore.Get`, `SqlDraftStore.Upsert`

### `server/channels/store/sqlstore/plugin_store.go`
To persist and manage key-value configuration data for plugins in the SQL database.

**Key functions:** `newSqlPluginStore`, `SaveOrUpdate`, `CompareAndSet`, `CompareAndDelete`, `SetWithOptions`



**Key Files:**
  - `server/channels/store/localcachelayer/file_info_layer.go`
  - `server/channels/store/searchlayer/file_info_layer.go`
  - `server/channels/store/sqlstore/draft_store.go`
  - `server/channels/store/sqlstore/plugin_store.go`


### E2E Testing

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## File Storage in E2E Testing

### `e2e-tests/cypress/utils/file.js`
To dynamically determine the list of test files to execute based on configuration, metadata, and environment context.

**Key functions:** `grepCommand`, `grepFiles`, `findFiles`, `diveOnFiles`, `getBaseTestFiles`



**Key Files:**
  - `e2e-tests/cypress/utils/file.js`


### Enterprise Features

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## File Storage in Enterprise Features

### `server/enterprise/elasticsearch/elasticsearch/bulk_client_req.go`
To provide a thread-safe, request-thresholded bulk indexing mechanism for Elasticsearch operations.

**Key functions:** `NewReqBulkClient`, `ReqBulkClient.IndexOp`, `ReqBulkClient.DeleteOp`, `ReqBulkClient.flushIfNecessary`, `ReqBulkClient.Stop`

### `server/enterprise/elasticsearch/elasticsearch/elasticsearch.go`
To manage the Elasticsearch client connection, index templates, and bulk processing operations for enterprise search functionality.

**Key functions:** `getJSONOrErrorStr`, `UpdateConfig`, `GetName`, `IsEnabled`, `IsActive`



**Key Files:**
  - `server/enterprise/elasticsearch/elasticsearch/bulk_client_req.go`
  - `server/enterprise/elasticsearch/elasticsearch/elasticsearch.go`


### Platform Services

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## File Storage in Platform Services

### `server/config/file.go`
To provide file-based storage and retrieval of application configuration and related files.

**Key functions:** `NewFileStore`, `resolveConfigFilePath`, `FileStore.resolveFilePath`, `FileStore.Set`, `FileStore.persist`

### `server/platform/services/remotecluster/sendfile.go`
To manage the asynchronous transfer of file data between Mattermost clusters.

**Key functions:** `SendFile`, `sendFile`, `sendFileToRemote`

### `server/platform/services/remotecluster/sendmsg.go`
To asynchronously send messages to remote clusters and manage the HTTP communication for distributed synchronization.

**Key functions:** `BroadcastMsg`, `SendMsg`, `sendMsg`, `sendFrameToRemote`

### `server/platform/shared/filestore/filesstore.go`
To define the abstraction for file storage operations and provide factory methods to instantiate concrete storage implementations.

**Key functions:** `NewFileBackendSettingsFromConfig`, `NewExportFileBackendSettingsFromConfig`, `FileBackendSettings.CheckMandatoryS3Fields`, `NewFileBackend`, `NewExportFileBackend`

### `server/platform/shared/filestore/s3store.go`
To provide a file storage backend implementation that persists data to S3-compatible object storage.

**Key functions:** `getContentType`, `NewS3FileBackend`, `NewS3FileBackendWithoutBifrost`, `newS3FileBackend`, `s3Trace.Write`



**Key Files:**
  - `server/config/file.go`
  - `server/platform/services/remotecluster/sendfile.go`
  - `server/platform/services/remotecluster/sendmsg.go`
  - `server/platform/shared/filestore/filesstore.go`
  - `server/platform/shared/filestore/s3store.go`


---
*Exported from ModernPath on 2026-03-24*
