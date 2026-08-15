/**
 * Mock API service for document operations
 * Provides endpoints for document retrieval, operations, and metadata
 */

import { documentService } from '../../services/DocumentService';
import type { Document, Comment, Annotation, DocumentOperation } from '../../types';

/**
 * Fetch document metadata and load binary via DocumentService
 * Returns metadata only; binary is kept in service, not React state
 */
export async function fetchDocument(documentId: string): Promise<Document> {
  return documentService.loadDocument(documentId);
}

/**
 * Fetch comments for a document
 */
export async function fetchDocumentComments(documentId: string): Promise<Comment[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 200));

  // Mock comments
  return [
    {
      id: 'comment-1',
      documentId,
      pageNumber: 5,
      text: 'Please review this section',
      author: 'Alice',
      createdDate: new Date().toISOString(),
      resolved: false,
    },
  ];
}

/**
 * Fetch annotations for a document
 */
export async function fetchDocumentAnnotations(documentId: string): Promise<Annotation[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 200));

  // Mock annotations
  return [
    {
      id: 'annot-1',
      documentId,
      pageNumber: 3,
      type: 'highlight',
      coords: { x: 100, y: 200, width: 300, height: 50 },
      color: '#ffff00',
      createdDate: new Date().toISOString(),
    },
  ];
}

/**
 * Execute document operation (split, merge, annotate, etc.)
 * Why: Operations are idempotent JSON; never sends entire binary
 * Backend processes operations and updates document version
 */
export async function executeDocumentOperation(operation: DocumentOperation): Promise<{
  success: boolean;
  newVersion: number;
  newDocumentId?: string;
}> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In production: POST /documents/{id}/operations
  // Backend would process operation, update document, increment version

  return {
    success: true,
    newVersion: operation.version + 1,
    newDocumentId: operation.op === 'split' ? `doc-split-${Date.now()}` : undefined,
  };
}

/**
 * Save annotations/comments for a document
 * Sends operation JSON, not document binary
 */
export async function saveDocumentAnnotations(
  _documentId: string,
  annotations: Annotation[]
): Promise<{ success: boolean; saved: number }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  // In production: POST /documents/{id}/annotations
  return { success: true, saved: annotations.length };
}

/**
 * Save comments for a document
 */
export async function saveDocumentComments(
  _documentId: string,
  comments: Comment[]
): Promise<{ success: boolean; saved: number }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  // In production: POST /documents/{id}/comments
  return { success: true, saved: comments.length };
}
