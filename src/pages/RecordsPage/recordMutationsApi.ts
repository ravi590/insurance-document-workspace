/**
 * Mock API service for record mutations (edit, delete, assign).
 * In a real application, these would call backend endpoints with authorization headers.
 * Backend would check permissions and return FORBIDDEN (403) if user lacks authorization.
 */

import type { InsuranceRecord, ApiError } from '../../types';
import {
  updateRecordInMemory,
  deleteRecordInMemory,
  assignRecordInMemory,
} from './recordsApi';

/**
 * Mock API error response when authorization fails
 */
function createAuthorizationError(action: string): ApiError {
  return {
    code: 'FORBIDDEN',
    message: `You do not have permission to ${action} this record. This action has been logged.`,
    details: {
      timestamp: new Date().toISOString(),
      action,
    },
  };
}

/**
 * Simulate API call to edit a record
 * In production: PATCH /records/:id with record data
 */
export async function editRecord(record: InsuranceRecord, updates: Partial<InsuranceRecord>): Promise<InsuranceRecord> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock authorization check
  // In production, backend would validate authorization header/token
  // For demo, we fail with 30% probability to show error handling
  if (Math.random() < 0.05) {
    throw createAuthorizationError('edit');
  }

  const updated = updateRecordInMemory(record.id, updates);
  if (!updated) {
    throw new Error('Record not found');
  }

  return updated;
}

/**
 * Simulate API call to delete a record
 * In production: DELETE /records/:id
 */
export async function deleteRecord(recordId: string): Promise<{ success: boolean; id: string }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock authorization check
  if (Math.random() < 0.05) {
    throw createAuthorizationError('delete');
  }

  const removed = deleteRecordInMemory(recordId);
  if (!removed) {
    throw new Error('Record not found');
  }

  return { success: true, id: recordId };
}

/**
 * Simulate API call to assign a record
 * In production: POST /records/:id/assign with assignment data
 */
export async function assignRecord(
  recordId: string,
  assignedTo: string
): Promise<{ success: boolean; recordId: string; assignedTo: string }> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock authorization check
  if (Math.random() < 0.05) {
    throw createAuthorizationError('assign');
  }

  const updated = assignRecordInMemory(recordId, assignedTo);
  if (!updated) {
    throw new Error('Record not found');
  }

  return { success: true, recordId, assignedTo };
}
