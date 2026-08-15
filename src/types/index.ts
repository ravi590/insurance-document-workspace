/**
 * Shared TypeScript type definitions for the insurance document workspace application.
 * Domain types represent core business entities.
 */

/**
 * User with role-based permissions
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'viewer' | 'editor' | 'admin';
}

/**
 * Permission grants specific capabilities to a user role.
 * This is evaluated server-side for authorization; frontend checks are UX-only.
 */
export interface Permission {
  action: 'view' | 'edit' | 'delete' | 'assign' | 'annotate' | 'comment';
  resource: 'records' | 'documents';
}

/**
 * Record represents a claim/insurance record with metadata.
 */
export interface InsuranceRecord {
  id: string;
  claimNumber: string;
  claimantName: string;
  company: string;
  assignedTo?: string;
  email: string;
  phone: string;
  claimAmount: number;
  status: 'active' | 'inactive' | 'pending' | 'resolved';
  createdDate: string;
  lastModified: string;
  documentId?: string; // Link to associated document
}

/**
 * API response wrapper for paginated records.
 */
export interface RecordsPageResponse {
  records: InsuranceRecord[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * Document metadata (not the binary content).
 * The binary PDF content is kept outside React state and managed by DocumentService.
 */
export interface Document {
  id: string;
  name: string;
  size: number; // bytes
  mimeType: 'application/pdf';
  pageCount: number;
  uploadedDate: string;
  lastModified: string;
  version: number; // Prevents concurrent edit conflicts
  recordId?: string; // Link to associated record
}

/**
 * Comment on a specific document page (metadata operation, not document mutation).
 */
export interface Comment {
  id: string;
  documentId: string;
  pageNumber: number;
  text: string;
  author: string;
  createdDate: string;
  resolved: boolean;
}

/**
 * Annotation on a specific document page (metadata operation, not document mutation).
 */
export interface Annotation {
  id: string;
  documentId: string;
  pageNumber: number;
  type: 'highlight' | 'box' | 'note';
  coords: {
    x: number;
    y: number;
    width?: number;
    height?: number;
  };
  color: string;
  createdDate: string;
}

/**
 * Payload for document operations (generic key-value, avoids name conflict with built-in Record type)
 */
export type OperationPayload = Record<string, unknown>;

/**
 * Document operation request sent to backend (never sends binary content).
 * Operations are idempotent and versioned for conflict detection.
 */
export interface DocumentOperation {
  id?: string;
  op: 'split' | 'merge' | 'delete' | 'edit' | 'annotate' | 'comment';
  documentId: string;
  version: number; // For optimistic concurrency control
  payload: OperationPayload;
}

/**
 * API error response
 */
export interface ApiError {
  code: string;
  message: string;
  details?: OperationPayload;
}

/**
 * API response wrapper for successful operations
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}
