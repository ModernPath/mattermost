# Interfaces: server/platform/services/docextractor

**Tier:** module
**Angle:** interfaces
**Target:** `server/platform/services/docextractor`

---

# Interfaces Documentation: Document Extractor Service

This document describes the interfaces, protocols, and integration points for the `docextractor` module, which provides text extraction capabilities from various file formats within the Platform Services subsystem.

## 1. Core API (Internal Go Interface)

The module exposes its functionality through a set of Go functions and a standard interface that allows other server components to request text extraction.

### Primary Entry Points
Defined in `server/platform/services/docextractor/docextractor.go`:

*   **`Extract(filename string, r io.ReadSeeker, settings ExtractSettings) (string, error)`**
    *   **Purpose**: The main entry point for extracting text using default extractors.
    *   **Parameters**:
        *   `filename`: The name of the file (used for extension matching).
        *   `r`: An `io.ReadSeeker` containing the file data.
        *   `settings`: An `ExtractSettings` struct.
    *   **Returns**: The extracted text as a string or an error.

*   **`ExtractWithExtraExtractors(filename string, r io.ReadSeeker, settings ExtractSettings, extraExtractors []Extractor) (string, error)`**
    *   **Purpose**: Allows extraction with a combination of default and caller-provided custom extractors.

### Configuration Structure
**`ExtractSettings`** (struct):
*   `ArchiveRecursion` (bool): Enables or disables extraction of files nested within archives.
*   `MaxFileSize` (int64): The maximum size limit for files being processed.
*   `MMPreviewURL` (string): The URL of the external Mattermost Preview microservice.
*   `MMPreviewSecret` (string): The authentication token for the external service.

### The Extractor Interface
Defined in `server/platform/services/docextractor/interface.go`:
Any new extraction strategy must implement this contract:
*   **`Name() string`**: Returns the unique identifier of the extractor.
*   **`Match(filename string) bool`**: Determines if the extractor supports the given file based on its name/extension.
*   **`Extract(filename string, r io.ReadSeeker, maxFileSize int64) (string, error)`**: Performs the actual text extraction.

---

## 2. External Service Integrations

The module integrates with an external microservice for processing specific office document formats.

### MMPreview Microservice Integration
Defined in `server/platform/services/docextractor/mmpreview.go`:

*   **Protocol**: HTTP/1.1
*   **Method**: `POST`
*   **Endpoint**: Configurable via `MMPreviewURL`.
*   **Authentication**: Uses the `Authentication` HTTP header to pass the `MMPreviewSecret`.
*   **Request Format**: `multipart/form-data`.
*   **Supported Extensions**: `.ppt`, `.odp`, `.xls`, `.xlsx`, `.ods`.
*   **Expected Response**: A PDF version of the submitted document (HTTP 200).
*   **Workflow**:
    1.  The module sends the office document to the MMPreview service.
    2.  The service returns a PDF.
    3.  The module then uses the internal `pdfExtractor` to convert that PDF into plain text.

---

## 3. Supported File Formats & Libraries

The module integrates several third-party libraries to handle specific file types:

| File Types | Library/Integration | Implementation File |
| :--- | :--- | :--- |
| `.doc`, `.docx`, `.pptx`, `.odt`, `.html`, `.rtf`, `.pdf` | `code.sajari.com/docconv/v2` | `documents.go` |
| `.zip`, `.tar`, `.tar.gz`, `.rar` | `github.com/mholt/archives` | `archive.go` |
| `.pdf` | `github.com/ledongthuc/pdf` | `pdf.go` |
| `.txt`, `.md` (and fallbacks) | Internal UTF-8 Validation | `plain.go` |

---

## 4. Error Handling and Resilience

The module employs specific patterns to ensure extraction does not crash the main process:

*   **Panic Recovery**: Both `pdf.go` and `documents.go` use `defer recover()` blocks to catch panics during the extraction of potentially malformed or malicious files, returning a standard Go error instead.
*   **Fallback Strategy**: The `combineExtractor` (in `combine.go`) iterates through matching extractors. If one fails, it logs a warning via `mlog` and attempts the next matching extractor rather than failing the entire request immediately.
*   **Content Validation**: The `plainExtractor` validates the first 1024 bytes of a file. If the content contains invalid UTF-8 or non-graphic characters (binary data), it returns an empty string and no error to prevent indexing binary junk.
*   **Resource Constraints**: 
    *   **MaxFileSize**: Enforced during archive decompression to prevent "zip bomb" attacks.
    *   **Temporary Files**: The `archiveExtractor` and `pdfExtractor` utilize local OS temporary storage for processing, ensuring cleanup via `defer os.Remove`.

---

## 5. Integration Patterns

### Composite Pattern
The module uses a `combineExtractor` to manage a collection of sub-extractors. This allows the system to treat a group of extractors as a single `Extractor` instance, delegating the `Match` and `Extract` calls to the appropriate member of the collection.

### Strategy Pattern
Individual extractors (e.g., `pdfExtractor`, `plainExtractor`, `archiveExtractor`) represent different strategies for text retrieval, selected dynamically based on the file extension and configuration.


---

## Summary

# Interfaces Documentation: Document Extractor Service
