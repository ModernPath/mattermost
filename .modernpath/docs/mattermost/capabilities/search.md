# Search

**Category:** search

Enables searching and filtering of architecture documentation and related artifacts.

## Implementations

### API Specifications

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in API Specifications

### `api/v4/source/elasticsearch.yaml`
To define the REST API interface for Elasticsearch administration tasks.

**Key functions:** `TestElasticsearch`, `PurgeElasticsearchIndexes`



**Key Files:**
  - `api/v4/source/elasticsearch.yaml`


### Channels Core

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in Channels Core

### `server/channels/api4/elasticsearch_test.go`
To test the security, permissions, and error handling of Elasticsearch management API endpoints.

**Key functions:** `TestElasticsearchTest`, `TestElasticsearchPurgeIndexes`

### `server/channels/app/searchengine.go`
To provide application-level methods for managing, testing, and purging Elasticsearch search indexes and determining the active search backend.

**Key functions:** `TestElasticsearch`, `SetSearchEngine`, `PurgeElasticsearchIndexes`, `ActiveSearchBackend`



**Key Files:**
  - `server/channels/api4/elasticsearch_test.go`
  - `server/channels/app/searchengine.go`


### Data Access Layer

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in Data Access Layer

### `server/channels/store/searchtest/post_layer.go`
To validate the correctness and robustness of the post search store implementation across different database backends.

**Key functions:** `TestSearchPostStore`, `testSearchPostsIncludingDMs`, `testSearchPostsWithPagination`

### `server/channels/store/searchtest/user_layer.go`
To test the user search and autocomplete capabilities of the data store layer.

**Key functions:** `TestSearchUserStore`, `testGetAllUsersInChannelWithEmptyTerm`, `testHonorChannelRestrictionsAutocompletingUsers`, `testAutocompleteUserByUsername`, `testAutocompleteUserByFirstName`



**Key Files:**
  - `server/channels/store/searchtest/post_layer.go`
  - `server/channels/store/searchtest/user_layer.go`


### E2E Testing

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in E2E Testing

### `server/enterprise/elasticsearch/opensearch/bulk_test.go`
To verify the correctness of the bulk operation buffering and flushing logic for OpenSearch.

**Key functions:** `setupBulkClient`, `createTestPost`, `TestBulkProcessor`, `TestNewBulk`, `TestIndexOp`

### `server/enterprise/elasticsearch/opensearch/opensearch_test.go`
To verify the functionality and error handling of the OpenSearch search engine implementation through integration tests.

**Key functions:** `TestOpensearchInterfaceTestSuite`, `OpensearchInterfaceTestSuite.SetupSuite`, `OpensearchInterfaceTestSuite.TearDownSuite`, `OpensearchInterfaceTestSuite.SetupTest`, `OpensearchInterfaceTestSuite.TestSyncBulkIndexChannels`



**Key Files:**
  - `server/enterprise/elasticsearch/opensearch/bulk_test.go`
  - `server/enterprise/elasticsearch/opensearch/opensearch_test.go`


### Enterprise Features

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in Enterprise Features

### `server/enterprise/elasticsearch/elasticsearch/bulk_client_data_test.go`
To ensure the correctness and robustness of the DataBulkClient's bulk operation logic through automated testing.

**Key functions:** `setupDataBulkClient`, `flushAndGetStats`, `TestDataIndexOp`, `TestDataDeleteOp`, `TestDataFlush`

### `server/enterprise/elasticsearch/init.go`
To register the appropriate Elasticsearch or OpenSearch interface implementations based on the server's configuration settings.

**Key functions:** `init`

### `server/enterprise/elasticsearch/opensearch/opensearch.go`
To implement the search engine provider logic for OpenSearch, managing connections, templates, and data indexing.

**Key functions:** `getJSONOrErrorStr`, `OpensearchInterfaceImpl.UpdateConfig`, `OpensearchInterfaceImpl.GetName`, `OpensearchInterfaceImpl.IsEnabled`, `OpensearchInterfaceImpl.IsActive`



**Key Files:**
  - `server/enterprise/elasticsearch/elasticsearch/bulk_client_data_test.go`
  - `server/enterprise/elasticsearch/init.go`
  - `server/enterprise/elasticsearch/opensearch/opensearch.go`


### Job Scheduler

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in Job Scheduler

### `server/channels/jobs/jobs_watcher.go`
Polls for pending jobs and dispatches them to registered workers for execution.

**Key functions:** `JobServer.MakeWatcher`, `Watcher.Start`, `Watcher.Stop`, `Watcher.PollAndNotify`

### `server/channels/jobs/product_notices/scheduler.go`
To calculate the next run time and manage the enabled state for the product notices job.

**Key functions:** `NextScheduleTime`, `MakeScheduler`

### `server/channels/jobs/schedulers.go`
Orchestrates the timing and execution of scheduled background jobs based on configuration and cluster state.

**Key functions:** `AddScheduler`, `Start`, `Stop`, `setNextRunTime`, `scheduleJob`



**Key Files:**
  - `server/channels/jobs/jobs_watcher.go`
  - `server/channels/jobs/product_notices/scheduler.go`
  - `server/channels/jobs/schedulers.go`


### Platform Services

- **Confidence:** 80.0%
- **Detection:** llm_enhanced
- **Status:** detected

## Search in Platform Services

### `server/platform/services/remotecluster/README.md`
Documents the Remote Cluster Service architecture, features, and design patterns.




**Key Files:**
  - `server/platform/services/remotecluster/README.md`


---
*Exported from ModernPath on 2026-03-24*
