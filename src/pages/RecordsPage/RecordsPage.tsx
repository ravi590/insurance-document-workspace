/**
 * Records page - displays paginated records grid with filtering and sorting
 * Serves as the main container for records management feature
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { useRecordsQuery } from '../../hooks/useRecordsQuery';
import { usePagination } from '../../hooks/usePagination';
import RecordsGrid from './RecordsGrid';
import RecordsFilters from './RecordsFilters';
import Pagination from './Pagination';
import { editRecord, deleteRecord, assignRecord } from './recordMutationsApi';
import type { InsuranceRecord } from '../../types';
import '../../styles/RecordsPage.css';

export default function RecordsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Pagination state
  const { page, limit, setPage, setLimit, goToFirstPage } = usePagination({
    initialPage: 1,
    initialLimit: 50,
  });

  // Filter and sort state
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const [sortBy, setSortBy] = useState('createdDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch records with current parameters
  // Why: Separation of concerns - data fetching logic is isolated in hook
  const { data, isLoading, error, refetch } = useRecordsQuery({
    page,
    limit,
    sortBy,
    sortOrder,
    filters,
  });

  /**
   * Handle filter changes
   * When user changes filters, reset to page 1
   * Why: Filters change the dataset size; staying on page 5 might not make sense
   */
  const handleFilterChange = useCallback((newFilters: Record<string, unknown>) => {
    setFilters(newFilters);
    goToFirstPage();
  }, [goToFirstPage]);

  /**
   * Handle sort changes
   * Reset to page 1 when sort changes
   */
  const handleSortChange = useCallback((newSortBy: string, newSortOrder: 'asc' | 'desc') => {
    setSortBy(newSortBy);
    setSortOrder(newSortOrder);
    goToFirstPage();
  }, [goToFirstPage]);

  /**
   * Handle row click - navigate to workspace for that record
   */
  const handleRowClick = useCallback((record: InsuranceRecord) => {
    if (record.documentId) {
      navigate(`/workspace/${record.documentId}`);
    }
  }, [navigate]);

  const handleEditRecord = useCallback(async (record: InsuranceRecord) => {
    const updatedName = window.prompt('Update claimant name:', record.claimantName);
    if (!updatedName || updatedName.trim() === record.claimantName) {
      return;
    }

    try {
      const updated = await editRecord(record, { claimantName: updatedName.trim() });
      if (!updated || !updated.id) {
        throw new Error('Edit failed');
      }
      await refetch();
      setStatus({ type: 'success', message: 'Record updated successfully.' });
    } catch (error) {
      setStatus({ type: 'error', message: 'Edit failed. Please retry.' });
    }
  }, [refetch]);

  const handleDeleteRecord = useCallback(async (record: InsuranceRecord) => {
    if (!window.confirm(`Delete record ${record.claimNumber}?`)) {
      return;
    }

    try {
      const result = await deleteRecord(record.id);
      if (!result.success) {
        throw new Error('Delete failed');
      }
      await refetch();
      setStatus({ type: 'success', message: 'Record deleted successfully.' });
    } catch (error) {
      setStatus({ type: 'error', message: 'Delete failed. Please retry.' });
    }
  }, [refetch]);

  const handleAssignRecord = useCallback(async (record: InsuranceRecord) => {
    const assignee = window.prompt('Assign record to:', user?.name || 'Unassigned');
    if (!assignee) {
      return;
    }

    try {
      const result = await assignRecord(record.id, assignee.trim());
      if (!result.success) {
        throw new Error('Assign failed');
      }
      await refetch();
      setStatus({ type: 'success', message: 'Record assigned successfully.' });
    } catch (error) {
      setStatus({ type: 'error', message: 'Assignment failed. Please retry.' });
    }
  }, [refetch, user?.name]);

  return (
    <div className="records-page">
      {/* Header with user info and logout */}
      <div className="records-page-header">
        <div>
          <h1>Insurance Records Dashboard</h1>
          <p className="subtitle">Manage and review insurance claims</p>
        </div>

        <div className="header-right">
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">({user?.role})</span>
          </div>
          <button onClick={logout} className="logout-button">
            Logout
          </button>
        </div>
      </div>

      {/* Filters section */}
      <RecordsFilters
        onFilterChange={handleFilterChange}
        onSortChange={handleSortChange}
        isLoading={isLoading}
      />

      {/* Error state */}
      {error && (
        <div className="error-message">
          <p>Error loading records: {error.message}</p>
        </div>
      )}

      {status && (
        <div className={`error-message ${status.type === 'success' ? 'success-message' : ''}`}>
          <p>{status.message}</p>
        </div>
      )}

      {/* Records grid */}
      <RecordsGrid
        records={data?.records || []}
        isLoading={isLoading}
        total={data?.total || 0}
        onRowClick={handleRowClick}
        onEdit={handleEditRecord}
        onDelete={handleDeleteRecord}
        onAssign={handleAssignRecord}
      />

      {/* Pagination footer */}
      {data && (
        <Pagination
          page={page}
          limit={limit}
          total={data.total}
          hasMore={data.hasMore}
          isLoading={isLoading}
          onPageChange={setPage}
          onLimitChange={limit => {
            setLimit(limit);
            goToFirstPage();
          }}
        />
      )}
    </div>
  );
}
