# Overview: server/platform/services/docextractor

**Tier:** module
**Angle:** overview
**Target:** `server/platform/services/docextractor`

---

# Module Overview: Document Extraction Service (`docextractor`)

## Executive Summary
The `docextractor` module is a core platform service designed to transform various file formats into plain text. Its primary value lies in enabling the system to "read" the contents of uploaded documents—such as PDFs, Microsoft Office files, and compressed archives—so that their text can be used for downstream processes like search indexing or content previews.

The service operates as an intelligent pipeline that automatically identifies the type of file provided and selects the most appropriate method for text extraction. It is built with a focus on resilience and security, incorporating safeguards such as file size limits and archive "zip bomb" protection to ensure that document processing does not negatively impact system performance.

## Business Purpose and Goals
The business purpose of this module is to provide a unified interface for content extraction across the Mattermost platform. By centralizing this logic, the system ensures consistent behavior when users upload different types of documents. Key goals evidenced in the implementation include:
*   **Comprehensive Format Support:** Providing a single entry point to handle everything from simple text files to complex proprietary document formats.
*   **System Stability:** Protecting the server from resource exhaustion by enforcing strict constraints on file sizes and recursive extraction depth.
*   **Extensibility:** Allowing the system to integrate with external microservices (like MMPreview) for specialized document conversions that cannot be handled locally.

## Key Capabilities and Features
*   **Broad Document Support:** Directly extracts text from PDF, DOCX, PPTX, ODT, RTF, and HTML files.
*   **Archive Inspection:** Capable of opening compressed archives (ZIP, RAR, TAR.GZ) and recursively extracting text from the files contained within them.
*   **Intelligent Routing:** Automatically matches files to the correct extractor based on file extensions and content headers.
*   **Remote Conversion Integration:** Connects to an external "MMPreview" microservice to handle specific office formats (such as XLS, ODS, and ODP) by converting them to PDF before final text extraction.
*   **Content Validation:** Includes a "plain text" fallback that validates whether a file contains readable UTF-8 text before attempting extraction, preventing the processing of binary or corrupted data.
*   **Security Constraints:** Implements mandatory file size limits (`MaxFileSize`) and configurable archive recursion settings to prevent denial-of-service attacks via malicious files.

## Business Domain Context
Within the Mattermost ecosystem, this module sits in the **Platform Services** layer. It acts as a bridge between raw file storage and the application's data-driven features. By converting binary blobs into searchable text, it transforms static files into discoverable information.

## High-Level Architecture
The module follows a **Composite Strategy** pattern. A central orchestrator receives an extraction request and consults a suite of specialized components:

1.  **Orchestrator:** The main entry point that manages settings (like recursion and size limits) and coordinates the extraction process.
2.  **Local Extractors:** Specialized logic for PDFs and standard document formats using local libraries.
3.  **Archive Handler:** A component that decompresses files and feeds individual entries back into the system for recursive processing.
4.  **Remote Service Adapter:** A bridge to the MMPreview microservice for handling complex office documents.
5.  **Fallback Handler:** A safety mechanism that processes plain text files or rejects non-textual binary data.

## Technology Stack Summary
*   **Language:** Go
*   **Archive Support:** `github.com/mholt/archives`
*   **PDF Processing:** `github.com/ledongthuc/pdf`
*   **Document Conversion:** `code.sajari.com/docconv/v2`
*   **External Integration:** HTTP-based multipart form communication with the MMPreview service.

## Key Metrics and Scale Information
*   **File Size Limits:** The system explicitly checks and enforces a `MaxFileSize` constraint during the extraction process to manage memory and CPU usage.
*   **Archive Recursion:** The system can be configured to either list file paths within archives or perform deep "recursive" extraction of the content inside those files, depending on the `ArchiveRecursion` setting.
*   **Validation Buffering:** The system inspects the first 1024 bytes of unknown files to determine if they are valid UTF-8 text before proceeding with full extraction.


---

## Summary

# Module Overview: Document Extraction Service (`docextractor`)
