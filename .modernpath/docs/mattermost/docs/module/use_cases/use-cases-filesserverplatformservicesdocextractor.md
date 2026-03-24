# Use Cases: server/platform/services/docextractor

**Tier:** module
**Angle:** use_cases
**Target:** `server/platform/services/docextractor`

---

This document describes the user-facing workflows and business processes implemented within the `docextractor` module. This module is responsible for identifying file types and extracting plain text content from various document formats and archives.

## Overview
The `docextractor` service provides a standardized way for the system to "read" the content of uploaded files. This is primarily used to enable text-based features such as search indexing and document previews. The system supports a wide range of formats including plain text, PDFs, Office documents, and compressed archives.

## User Roles and Personas
*   **Not explicitly defined in code:** The module does not contain role-based access control (RBAC) or permission logic. It operates as a backend service that processes files regardless of the specific user role, provided the calling service has initiated the request.

## Key User Journeys and Business Processes

### 1. Document Text Extraction Workflow
When a file is processed by the system, the `docextractor` orchestrates a pipeline to convert the file's binary data into a searchable text string.

**Process Flow:**
1.  **Request Initiation:** The system calls `Extract` or `ExtractWithExtraExtractors` providing an `io.ReadSeeker` and a filename.
2.  **Extractor Matching:** The `combineExtractor` iterates through registered sub-extractors (e.g., `pdfExtractor`, `documentExtractor`, `plainExtractor`) and calls `Match(filename)` to find a compatible handler.
3.  **Content Extraction:** The first matching extractor attempts to parse the file.
4.  **Resilience Check:** If a matching extractor fails (e.g., a corrupted file), the `combineExtractor` logs a warning and attempts to use the next matching extractor in the chain instead of failing the entire request.
5.  **Result Return:** The system returns the successfully extracted text string.

### 2. Compressed Archive Processing
Users can upload archives (ZIP, RAR, TAR.GZ), and the system can extract text from the files contained within them.

**Process Flow:**
1.  **Archive Identification:** The `archiveExtractor` matches the file extension using the `archives` library.
2.  **Recursion Check:** The system checks the `ExtractSettings.ArchiveRecursion` flag.
    *   **If False:** The extractor returns a list of file paths found within the archive.
    *   **If True:** The extractor decompresses the archive to a temporary file and walks the internal directory tree.
3.  **Nested Extraction:** For every file inside the archive, the system recursively calls a `SubExtractor` to get the text content.
4.  **Path Sanitization:** Filenames within archives are sanitized (replacing hyphens, dots, and commas with spaces) before being included in the output.
5.  **Aggregation:** The text from all internal files is concatenated and returned.

### 3. Office Document Conversion (MMPreview Integration)
For complex office formats (PowerPoint, Excel, OpenOffice), the system can delegate extraction to an external microservice.

**Process Flow:**
1.  **Format Matching:** The `mmPreviewExtractor` identifies files with extensions: `.ppt`, `.odp`, `.xls`, `.xlsx`, or `.ods`.
2.  **External Request:** The file is sent via a multipart HTTP POST request to a configured `MMPreviewURL`.
3.  **Secure Communication:** If a `MMPreviewSecret` is configured, it is sent in the `Authentication` header.
4.  **PDF Conversion:** The external service converts the office document into a PDF and returns it.
5.  **Secondary Extraction:** The system uses the internal `pdfExtractor` to parse the text from the returned PDF data.

## Business Rules and Constraints

| Rule Category | Description | Location |
| :--- | :--- | :--- |
| **File Size Limits** | Extraction from archives is limited by `MaxFileSize` to prevent "zip bomb" denial-of-service attacks. | `archive.go` |
| **Supported Formats** | Explicitly supports: `.doc`, `.docx`, `.pptx`, `.odt`, `.html`, `.rtf`, `.pdf`, `.zip`, `.rar`, `.tar.gz`. | `documents.go`, `archive.go` |
| **Text Validation** | Plain text files must consist of valid UTF-8 graphic characters or whitespace; binary files are rejected by the `plainExtractor`. | `plain.go` |
| **Fallback Behavior** | If no specialized extractor matches or succeeds, the `plainExtractor` acts as a catch-all for text-like files. | `docextractor.go` |
| **Safety** | The system uses `recover()` to catch panics during the extraction of potentially malicious or malformed documents. | `documents.go`, `pdf.go` |

## Sequence Diagram: Recursive Archive Extraction
This diagram illustrates the workflow when a user uploads a ZIP file and recursion is enabled.

```mermaid
sequenceDiagram
    participant Client
    participant DocExtractor as docextractor.go
    participant ArchiveExt as archiveExtractor
    participant SubExt as SubExtractor (Composite)
    participant PDFExt as pdfExtractor

    Client->>DocExtractor: Extract("data.zip", ArchiveRecursion: true)
    DocExtractor->>ArchiveExt: Match("data.zip")
    ArchiveExt-->>DocExtractor: true
    DocExtractor->>ArchiveExt: Extract()
    Note over ArchiveExt: Decompress to Temp
    ArchiveExt->>ArchiveExt: Walk internal files
    loop For each file (e.g., "manual.pdf")
        ArchiveExt->>SubExt: Extract("manual.pdf")
        SubExt->>PDFExt: Match("manual.pdf")
        PDFExt-->>SubExt: true
        SubExt->>PDFExt: Extract()
        PDFExt-->>SubExt: "Extracted PDF Text"
        SubExt-->>ArchiveExt: "Extracted PDF Text"
    end
    ArchiveExt-->>DocExtractor: Concatenated Text from all files
    DocExtractor-->>Client: Final Text String
```

## Edge Cases and Error Handling
*   **Empty Files:** The PDF extractor returns an error if the file is empty, while the plain text extractor returns an empty string without an error.
*   **Malformed Archives:** If an archive is corrupted, the system performs deferred cleanup of temporary files and returns an error describing the failure (e.g., "failed to create temp file" or "failed to read entry").
*   **Non-UTF8 Content:** The `plainExtractor` validates the first 1024 bytes; if invalid UTF-8 or non-graphic characters (binary) are detected, it returns an empty string to prevent garbage data from entering the system.
*   **External Service Down:** If the `MMPreview` service returns a non-200 HTTP status, the extraction process for that specific office document fails.


---

## Summary

This document describes the user-facing workflows and business processes implemented within the `docextractor` module. This module is responsible for identifying file types and extracting plain text content from various document formats and archives.
