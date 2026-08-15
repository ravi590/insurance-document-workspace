/**
 * PDF Handler - handles PDF document retrieval, parsing, and page-level rendering
 * Encapsulates all PDF-specific operations.
 * Other document formats (DOCX, images) would have similar handlers.
 */

import { getDocument, type PDFDocumentLoadingTask, type PDFDocumentProxy } from 'pdfjs-dist';

/**
 * Represents a loaded PDF document in memory.
 * The binary content is kept here, NOT in React state.
 */
export interface PdfDocument {
  id: string;
  pageCount: number;
  blob: Blob;
  mimeType: 'application/pdf';
  loadedDate: Date;
  pdfDocument: PDFDocumentProxy;
  loadingTask: PDFDocumentLoadingTask;
  /**
   * Production: pages loaded would track which byte ranges have been fetched
   * POC: we load entire PDF at once
   */
  pagesLoaded: number[];
}

/**
 * PdfHandler - format-specific adapter for PDF documents
 */
export class PdfHandler {
  /**
   * Load a PDF document from a blob
   * Why: Keeps binary in handler memory, not React state
   */
  async loadDocument(documentId: string, blob: Blob): Promise<PdfDocument> {
    // Keep the binary and PDF.js proxy in the handler, outside React state.
    const data = new Uint8Array(await blob.arrayBuffer());
    const loadingTask = getDocument({ data });
    const pdfDocument = await loadingTask.promise;

    return {
      id: documentId,
      pageCount: pdfDocument.numPages,
      blob,
      mimeType: 'application/pdf',
      loadedDate: new Date(),
      pdfDocument,
      loadingTask,
      pagesLoaded: Array.from({ length: pdfDocument.numPages }, (_, i) => i + 1),
    };
  }

  /**
   * Get the PDF blob for rendering
   */
  getPdfBlob(document: PdfDocument): Blob {
    return document.blob;
  }

  /**
   * Check if a page range is loaded (for lazy loading)
   * In production: tracks which byte ranges have been fetched
   */
  isPageRangeLoaded(_document: PdfDocument, _startPage: number, _endPage: number): boolean {
    // POC: all pages loaded at once
    return true;
  }

  /**
   * In production: Fetch a specific page range using HTTP Range requests
   * POC: all pages already loaded
   */
  async fetchPageRange(
    _documentId: string,
    _startPage: number,
    _endPage: number
  ): Promise<Blob> {
    // In production: GET /documents/{id}?range=pages%3D{start}-{end}
    // This would return only the bytes for those pages
    throw new Error('Page range fetching not implemented in POC. All pages loaded on init.');
  }

  /**
   * Check if handler supports a document
   */
  canHandle(mimeType: string): boolean {
    return mimeType === 'application/pdf';
  }
}

/**
 * Create a singleton PDF handler instance
 */
export const pdfHandler = new PdfHandler();
