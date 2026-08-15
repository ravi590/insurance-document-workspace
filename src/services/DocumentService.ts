/**
 * Document Service - format-agnostic interface for document operations
 * Delegates to specific handlers (PDF, DOCX, etc.) based on document type
 * Keeps document binary outside React state and manages efficient retrieval
 */

import type { Document } from '../types';
import { pdfHandler, type PdfDocument } from './PdfHandler';

/**
 * In-memory document cache
 * Maps document ID to loaded document in handler
 * Why: Avoid re-fetching same document; keeps binary outside React state
 */
const documentCache = new Map<string, PdfDocument>();

/**
 * DocumentService - main service for document operations
 */
export class DocumentService {
  /**
   * Fetch and load a document by ID
   * Returns document metadata; binary is managed internally
   * Why: Separation - metadata in React state, binary in service
   */
  async loadDocument(documentId: string): Promise<Document> {
    // Simulate fetch from backend
    // In production: GET /documents/{id} returns metadata + permissions check
    await new Promise(resolve => setTimeout(resolve, 200));

    // Check cache first
    const cachedDocument = documentCache.get(documentId);
    if (cachedDocument) {
      return this.createMetadata(documentId, cachedDocument);
    }

    // Fetch binary blob
    // In production: GET /documents/{id}/content
    const blob = await this.fetchDocumentBlob(documentId);

    // Load via appropriate handler
    const pdfDoc = await pdfHandler.loadDocument(documentId, blob);
    documentCache.set(documentId, pdfDoc);

    return this.createMetadata(documentId, pdfDoc);
  }

  /**
   * Get loaded PDF document for rendering
   * Returns null if document not loaded
   */
  getLoadedPdfDocument(documentId: string): PdfDocument | null {
    return documentCache.get(documentId) || null;
  }

  /**
   * Fetch document blob from server
   * In production: implements range requests for large files
   */
  private async fetchDocumentBlob(_documentId: string): Promise<Blob> {
    // The POC uses one fabricated local PDF. Production would fetch an authorized
    // document stream or ranges; its binary remains in this service/handler layer.
    const response = await fetch('/sample-claim-document.pdf');
    if (!response.ok) {
      throw new Error('Unable to load the sample claim document');
    }

    return response.blob();
  }

  private createMetadata(documentId: string, pdfDoc: PdfDocument): Document {
    return {
      id: documentId,
      name: 'Sample insurance claim document.pdf',
      size: pdfDoc.blob.size,
      mimeType: 'application/pdf',
      pageCount: pdfDoc.pageCount,
      uploadedDate: pdfDoc.loadedDate.toISOString(),
      lastModified: pdfDoc.loadedDate.toISOString(),
      version: 1,
      recordId: documentId.replace('doc-', 'record-'),
    };
  }

  /**
   * Fetch a specific page range
   * In production: Implements lazy loading for large documents
   */
  async fetchPageRange(_documentId: string, startPage: number, endPage: number): Promise<Blob | null> {
    const pdfDoc = documentCache.get(_documentId);
    if (!pdfDoc) return null;

    // Check if range is already loaded
    if (pdfHandler.isPageRangeLoaded(pdfDoc, startPage, endPage)) {
      return pdfDoc.blob;
    }

    // In production: fetch new range using HTTP Range requests
    return await pdfHandler.fetchPageRange(_documentId, startPage, endPage);
  }

  /**
   * Clear document from cache
   * Use when user closes document or switches to another
   */
  unloadDocument(documentId: string): void {
    const pdfDoc = documentCache.get(documentId);
    if (pdfDoc) {
      void pdfDoc.loadingTask.destroy();
    }
    documentCache.delete(documentId);
  }

  /**
   * Get document metadata
   * Why: Metadata queries don't need to fetch binary
   */
  async getDocumentMetadata(documentId: string): Promise<Document | null> {
    // In production: GET /documents/{id}/metadata
    await new Promise(resolve => setTimeout(resolve, 100));

    // Return from cache if loaded
    const pdfDoc = documentCache.get(documentId);
    if (pdfDoc) {
      return this.createMetadata(documentId, pdfDoc);
    }

    return null;
  }
}

/**
 * Export singleton instance
 */
export const documentService = new DocumentService();
