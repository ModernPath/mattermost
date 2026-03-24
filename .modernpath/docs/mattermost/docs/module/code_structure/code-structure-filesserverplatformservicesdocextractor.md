# Code Structure: server/platform/services/docextractor

**Tier:** module
**Angle:** code_structure
**Target:** `server/platform/services/docextractor`

---

# Code Structure Documentation: `server/platform/services/docextractor`

## Overview
The `docextractor` module is a Go-based service within the Platform Services subsystem designed for extracting plain text from various document formats and archives. The architecture follows a highly modular, interface-driven design using the **Strategy** and **Composite** patterns. This allows the system to dynamically select and chain multiple extraction methods based on file extensions and content types.

## Directory & File Organization

The module consists of 11 files located in a flat structure within the `docextractor` directory.

### Core Orchestration
- **`interface.go`**: Defines the `Extractor` interface, the central contract for all extraction logic.
- **`docextractor.go`**: The primary entry point. It provides the high-level API (`Extract`, `ExtractWithExtraExtractors`) and manages the `ExtractSettings` configuration.
- **`combine.go`**: Implements the `combineExtractor`, a composite object that aggregates multiple sub-extractors and iterates through them to find a match.

### Concrete Extractor Implementations
- **`archive.go`**: Handles compressed formats (ZIP, TAR, etc.) using recursive extraction logic.
- **`documents.go`**: Uses the `docconv` library to process office formats like DOCX, ODT, and HTML.
- **`pdf.go`**: A specialized extractor for PDF files using the `ledongthuc/pdf` library.
- **`mmpreview.go`**: An adapter that delegates extraction to an external "MMPreview" microservice via HTTP POST for specific office formats (PPT, XLS).
- **`plain.go`**: A fallback extractor for plain text files, performing UTF-8 validation.

### Testing Suite
- **`docextractor_test.go`**: Integration tests for the full pipeline, including archive recursion and file size limits.
- **`pdf_test.go`**: Unit tests specifically for PDF extraction.
- **`plain_test.go`**: Unit tests for plain text and binary data handling.

## Component Architecture

### The `Extractor` Interface
All extraction components must implement the interface defined in `interface.go`:
- `Name() string`: Returns the extractor identifier.
- `Match(filename string) bool`: Determines if the extractor supports the given file.
- `Extract(filename string, r io.ReadSeeker, maxFileSize int64) (string, error)`: Performs the actual text extraction.

### Extraction Pipeline (Composite Pattern)
The system uses `combineExtractor` to manage a list of `Extractor` implementations. When an extraction is requested, the system:
1. Iterates through registered extractors.
2. Calls `Match()` on each.
3. If a match is found, calls `Extract()`.
4. If an extractor fails, it logs a warning via `mlog` and continues to the next matching extractor (resilience pattern).

### Dependency Graph

```mermaid
graph TD
    subgraph "Entry Point"
        DE[docextractor.go]
    end

    subgraph "Orchestration"
        CE[combineExtractor]
    end

    subgraph "Implementations"
        AE[archiveExtractor]
        PE[pdfExtractor]
        DocE[documentExtractor]
        MME[mmPreviewExtractor]
        PlainE[plainExtractor]
    end

    subgraph "External Libraries"
        MHolt[github.com/mholt/archives]
        DocConv[code.sajari.com/docconv/v2]
        Ledong[github.com/ledongthuc/pdf]
    end

    DE --> CE
    CE --> AE
    CE --> PE
    CE --> DocE
    CE --> MME
    CE --> PlainE

    AE -.-> CE
    AE --> MHolt
    PE --> Ledong
    DocE --> DocConv
    MME --> PE
```

## Key Data Structures

### `ExtractSettings` (`docextractor.go`)
Used to configure the extraction process:
- `ArchiveRecursion` (bool): Enables/disables looking into nested archives.
- `MaxFileSize` (int64): Limit for individual file extraction.
- `MMPreviewURL` (string): Endpoint for the external conversion service.
- `MMPreviewSecret` (string): Authentication token for the external service.

### `doconvConverterByExtensions` (`documents.go`)
A map that associates file extensions (doc, docx, pptx, odt, html, rtf, pdf) with specific conversion functions from the `docconv` library.

## Code Patterns & Architectural Decisions

### Strategy Pattern
Each file type handler (`pdfExtractor`, `plainExtractor`, etc.) is a strategy. The `docextractor.go` orchestrator selects the appropriate strategy at runtime based on the file extension.

### Recursive Extraction
The `archiveExtractor` in `archive.go` takes a `SubExtractor` (which is usually the `combineExtractor`). This allows it to decompress an archive and then use the full power of the extraction pipeline to process the files found inside, supporting nested archives if `ArchiveRecursion` is enabled.

### Panic Recovery
Both `pdf.go` and `documents.go` implement a **Recovery Pattern**. They use `defer recover()` to catch panics that might occur during the parsing of potentially malformed or malicious files, ensuring the server process remains stable.

### Resource Management
The module heavily uses `io.ReadSeeker` to handle file data efficiently and utilizes `os.CreateTemp` for processing large files (like PDFs or archives) that cannot be handled entirely in memory. Deferred cleanup (`os.Remove`) is consistently used to manage these temporary files.

## External Dependencies

| Dependency | Purpose | Used In |
| :--- | :--- | :--- |
| `github.com/mholt/archives` | Archive identification and decompression | `archive.go` |
| `code.sajari.com/docconv/v2` | Office document to text conversion | `documents.go` |
| `github.com/ledongthuc/pdf` | PDF text parsing | `pdf.go` |
| `github.com/pkg/errors` | Error wrapping with context | `mmpreview.go` |
| `github.com/stretchr/testify` | Test assertions and requirements | All test files |

## Entry Points
- **`Extract(filename string, r io.ReadSeeker, settings ExtractSettings)`**: Standard entry point using default extractors.
- **`ExtractWithExtraExtractors(...)`**: Advanced entry point allowing callers to inject custom `Extractor` implementations into the pipeline.


---

## Summary

# Code Structure Documentation: `server/platform/services/docextractor`
