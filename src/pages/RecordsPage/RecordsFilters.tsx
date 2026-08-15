/**
 * Records filters component - search, sort, and filter controls
 * Controlled component: React state is source of truth for filter/sort values
 */

import { useState, useCallback, useEffect } from 'react';
import '../../styles/RecordsFilters.css';

interface RecordsFiltersProps {
  onFilterChange: (filters: Record<string, unknown>) => void;
  onSortChange: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  isLoading: boolean;
}

export default function RecordsFilters({
  onFilterChange,
  onSortChange,
  isLoading,
}: RecordsFiltersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  /**
   * Search is debounced so a rapid series of keystrokes triggers a single API request.
   * Why: It reduces unnecessary network traffic and client-side work.
   */
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange({
        search: searchTerm,
        status: statusFilter,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, onFilterChange]);
  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setStatusFilter(value);
    onFilterChange({
      search: searchTerm,
      status: value,
    });
  };

  const handleSortByChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSortBy(value);
    onSortChange(value, sortOrder);
  };

  const handleSortOrderChange = (order: 'asc' | 'desc') => {
    setSortOrder(order);
    onSortChange(sortBy, order);
  };

  return (
    <div className="records-filters">
      <div className="filters-group">
        {/* Search input - controlled component */}
        <div className="filter-item">
          <label htmlFor="search-input">Search</label>
          <input
            id="search-input"
            type="text"
            placeholder="Claim #, claimant name, email..."
            value={searchTerm}
            onChange={handleSearchChange}
            disabled={isLoading}
            className="filter-input"
          />
        </div>

        {/* Status filter - controlled component */}
        <div className="filter-item">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={handleStatusChange}
            disabled={isLoading}
            className="filter-select"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="filters-group">
        {/* Sort by field */}
        <div className="filter-item">
          <label htmlFor="sort-by">Sort By</label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={handleSortByChange}
            disabled={isLoading}
            className="filter-select"
          >
            <option value="createdDate">Created Date</option>
            <option value="claimAmount">Claim Amount</option>
            <option value="claimantName">Claimant Name</option>
            <option value="status">Status</option>
          </select>
        </div>

        {/* Sort order buttons */}
        <div className="filter-item sort-order">
          <label>Order</label>
          <div className="sort-buttons">
            <button
              onClick={() => handleSortOrderChange('asc')}
              disabled={isLoading}
              className={`sort-btn ${sortOrder === 'asc' ? 'active' : ''}`}
              aria-pressed={sortOrder === 'asc'}
            >
              ↑ Ascending
            </button>
            <button
              onClick={() => handleSortOrderChange('desc')}
              disabled={isLoading}
              className={`sort-btn ${sortOrder === 'desc' ? 'active' : ''}`}
              aria-pressed={sortOrder === 'desc'}
            >
              ↓ Descending
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
