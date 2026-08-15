/**
 * Document Operations Handler - implements all document mutation operations
 * Split, Merge, Delete, Edit, Annotate, Comment
 * Why: Operations are idempotent JSON; never transmits document binary
 */

import { executeDocumentOperation } from './documentApi';
import type { DocumentOperation } from '../../types';

/**
 * Split operation - split document at specified page
 * Creates new document with pages N+1 to end
 * Original document retained with pages 1 to N
 */
export async function splitDocument(
  documentId: string,
  pageNumber: number,
  recordId: string
): Promise<{
  success: boolean;
  originalDocumentVersion?: number;
  newDocumentId?: string;
  newDocumentVersion?: number;
  error?: string;
}> {
  const operation: DocumentOperation = {
    documentId,
    op: 'split',
    version: 1,
    payload: {
      pageNumber,
      recordId,
    },
  };

  try {
    const result = await executeDocumentOperation(operation);
    return {
      success: result.success,
      originalDocumentVersion: result.newVersion,
      newDocumentId: result.newDocumentId,
      newDocumentVersion: result.newVersion,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to split document',
    };
  }
}

/**
 * Merge operation - merge current document with another
 * Combines pages from both documents
 */
export async function mergeDocuments(
  documentId1: string,
  documentId2: string,
  insertAfterPage: number,
  recordId: string
): Promise<{
  success: boolean;
  mergedDocumentId?: string;
  newVersion?: number;
  error?: string;
}> {
  const operation: DocumentOperation = {
    documentId: documentId1,
    op: 'merge',
    version: 1,
    payload: {
      pageNumber: insertAfterPage,
      recordId,
      targetDocumentId: documentId2,
    },
  };

  try {
    const result = await executeDocumentOperation(operation);
    return {
      success: result.success,
      mergedDocumentId: documentId1,
      newVersion: result.newVersion,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to merge documents',
    };
  }
}

/**
 * Delete operation - delete document
 */
export async function deleteDocument(
  documentId: string,
  recordId: string
): Promise<{
  success: boolean;
  error?: string;
}> {
  const operation: DocumentOperation = {
    documentId,
    op: 'delete',
    version: 1,
    payload: {
      recordId,
    },
  };

  try {
    const result = await executeDocumentOperation(operation);
    return {
      success: result.success,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to delete document',
    };
  }
}

/**
 * Edit operation - add a page-level text overlay edit representation.
 * This is a POC-only edit model for document content changes; it does not rewrite
 * arbitrary existing PDF text objects.
 */
export async function editDocument(
  documentId: string,
  pageNumber: number,
  text: string,
  position: { x: number; y: number },
  recordId: string,
  format?: { fontSize?: number; color?: string }
): Promise<{
  success: boolean;
  newVersion?: number;
  error?: string;
}> {
  const operation: DocumentOperation = {
    documentId,
    op: 'edit',
    version: 1,
    payload: {
      recordId,
      pageNumber,
      text,
      position,
      format: format ?? { fontSize: 16, color: '#111827' },
    },
  };

  try {
    const result = await executeDocumentOperation(operation);
    return {
      success: result.success,
      newVersion: result.newVersion,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to edit document',
    };
  }
}

/**
 * Annotate operation - add annotation to document page
 */
export async function annotateDocument(
  documentId: string,
  pageNumber: number,
  annotation: {
    type: string;
    color: string;
    coords: { x: number; y: number; width: number; height: number };
  },
  recordId: string
): Promise<{
  success: boolean;
  annotationId?: string;
  newVersion?: number;
  error?: string;
}> {
  const operation: DocumentOperation = {
    documentId,
    op: 'annotate',
    version: 1,
    payload: {
      pageNumber,
      recordId,
      annotation,
    },
  };

  try {
    const result = await executeDocumentOperation(operation);
    return {
      success: result.success,
      annotationId: `annot-${Date.now()}`,
      newVersion: result.newVersion,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to annotate document',
    };
  }
}

/**
 * Comment operation - add comment to document page
 */
export async function commentOnDocument(
  documentId: string,
  pageNumber: number,
  text: string,
  author: string,
  recordId: string
): Promise<{
  success: boolean;
  commentId?: string;
  newVersion?: number;
  error?: string;
}> {
  const operation: DocumentOperation = {
    documentId,
    op: 'comment',
    version: 1,
    payload: {
      pageNumber,
      recordId,
      text,
      author,
    },
  };

  try {
    const result = await executeDocumentOperation(operation);
    return {
      success: result.success,
      commentId: `comment-${Date.now()}`,
      newVersion: result.newVersion,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Failed to add comment',
    };
  }
}

/**
 * Batch operations - queue multiple operations for single save
 * Why: Reduces API calls; backend processes atomically
 */
export async function executeOperationBatch(
  operations: DocumentOperation[]
): Promise<{
  success: boolean;
  processed: number;
  failed: number;
  errors: { operationId: string; error: string }[];
}> {
  // In production: POST /documents/batch-operations with array
  // Backend would process atomically and return results
  const results = {
    success: true,
    processed: 0,
    failed: 0,
    errors: [] as { operationId: string; error: string }[],
  };

  for (const op of operations) {
    try {
      await executeDocumentOperation(op);
      results.processed += 1;
    } catch (err) {
      results.failed += 1;
      results.errors.push({
        operationId: op.id ?? `op-${Date.now()}`,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
    }
  }

  return results;
}
