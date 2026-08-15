/**
 * Mock API service for records management.
 * Provides server-side filtering, sorting, and pagination.
 * In production, these operations would run on the backend.
 */

import type { InsuranceRecord, RecordsPageResponse } from '../../types';

/**
 * Generate mock insurance records for testing
 * Creates 25,000+ records to demonstrate scalability
 */
function generateMockRecords(count: number): InsuranceRecord[] {
  const companies = ['Microsoft', 'Apple', 'Google', 'Amazon', 'Meta', 'Tesla', 'Netflix', 'Oracle'];
  const statuses: InsuranceRecord['status'][] = ['active', 'inactive', 'pending', 'resolved'];
  const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'Michael', 'Jennifer', 'William', 'Linda'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
  const assignees = ['Alice', 'Bob', 'Carla', 'Derek', 'Erin'];

  const records: InsuranceRecord[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[i % firstNames.length];
    const lastName = lastNames[Math.floor(i / firstNames.length) % lastNames.length];
    const recordNumber = String(i).padStart(8, '0');
    const month = Math.floor(i / 1000) % 12;
    const day = (i % 28) + 1;
    const deterministicAmount = ((i * 7919) % 495000) + 5000;

    records.push({
      id: `record-${recordNumber}`,
      claimNumber: `CLM-2024-${String(i + 1).padStart(6, '0')}`,
      claimantName: `${firstName} ${lastName}`,
      company: companies[i % companies.length],
      assignedTo: assignees[i % assignees.length],
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      phone: `555-${String(Math.floor(i / 100) % 10000).padStart(4, '0')}`,
      claimAmount: Number((deterministicAmount / 100).toFixed(2)),
      status: statuses[i % statuses.length],
      createdDate: new Date(2024, month, day).toISOString(),
      lastModified: new Date(2024, month, (day + (i % 7)) % 28 || 28).toISOString(),
      documentId: `doc-${String(i).padStart(6, '0')}`,
    });
  }

  return records;
}

/**
 * In-memory dataset for the lifetime of the running application session.
 * This is a POC-only backend; it is not persisted across browser reloads.
 */
const allRecords: InsuranceRecord[] = generateMockRecords(25000);

export function getAllRecords(): InsuranceRecord[] {
  return allRecords;
}

export function updateRecordInMemory(
  recordId: string,
  updates: Partial<InsuranceRecord>
): InsuranceRecord | null {
  const index = allRecords.findIndex(record => record.id === recordId);
  if (index === -1) {
    return null;
  }

  const updated = {
    ...allRecords[index],
    ...updates,
    lastModified: new Date().toISOString(),
  };

  allRecords[index] = updated;
  return updated;
}

export function deleteRecordInMemory(recordId: string): boolean {
  const index = allRecords.findIndex(record => record.id === recordId);
  if (index === -1) {
    return false;
  }

  allRecords.splice(index, 1);
  return true;
}

export function assignRecordInMemory(recordId: string, assignedTo: string): InsuranceRecord | null {
  return updateRecordInMemory(recordId, { assignedTo, lastModified: new Date().toISOString() });
}

/**
 * Apply server-side filtering to records
 */
function filterRecords(
  records: InsuranceRecord[],
  filters: Record<string, unknown>
): InsuranceRecord[] {
  return records.filter(record => {
    if (filters.status && record.status !== filters.status) return false;
    if (filters.company && !record.company.toLowerCase().includes(String(filters.company).toLowerCase())) return false;
    if (filters.search) {
      const term = String(filters.search).toLowerCase();
      return (
        record.claimNumber.toLowerCase().includes(term) ||
        record.claimantName.toLowerCase().includes(term) ||
        record.email.toLowerCase().includes(term)
      );
    }
    return true;
  });
}

/**
 * Apply server-side sorting to records
 * Why: Server-side sorting avoids transferring all 25K records when sort changes.
 * The client only receives the sorted page requested, reducing bandwidth and client processing.
 */
function sortRecords(
  records: InsuranceRecord[],
  sortBy: string = 'createdDate',
  sortOrder: 'asc' | 'desc' = 'desc'
): InsuranceRecord[] {
  const sorted = [...records];
  sorted.sort((a, b) => {
    let aVal: unknown = a[sortBy as keyof InsuranceRecord];
    let bVal: unknown = b[sortBy as keyof InsuranceRecord];

    // Handle numeric comparisons
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    }

    // Handle string comparisons
    const aStr = String(aVal);
    const bStr = String(bVal);
    if (sortOrder === 'asc') {
      return aStr.localeCompare(bStr);
    }
    return bStr.localeCompare(aStr);
  });

  return sorted;
}

/**
 * Fetch records with server-side filtering, sorting, and pagination
 * Simulates real API delay to mimic network latency
 */
export async function fetchRecords(
  page: number = 1,
  limit: number = 50,
  sortBy: string = 'createdDate',
  sortOrder: 'asc' | 'desc' = 'desc',
  filters: Record<string, unknown> = {}
): Promise<RecordsPageResponse> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  // Apply filtering
  let filtered = filterRecords(allRecords, filters);

  // Apply sorting
  const sorted = sortRecords(filtered, sortBy, sortOrder);

  // Apply pagination
  const start = (page - 1) * limit;
  const end = start + limit;
  const records = sorted.slice(start, end);

  return {
    records,
    total: sorted.length,
    page,
    limit,
    hasMore: end < sorted.length,
  };
}

/**
 * Fetch a single record by ID
 */
export async function fetchRecordById(id: string): Promise<InsuranceRecord | null> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 200));

  return allRecords.find(r => r.id === id) || null;
}
