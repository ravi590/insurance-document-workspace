/**
 * Pagination component for navigating through pages of records
 */

import '../../styles/Pagination.css';

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
  isLoading: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function Pagination({
  page,
  limit,
  total,
  hasMore,
  isLoading,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  const startRecord = (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total);
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="pagination-container">
      <div className="pagination-info">
        <span>
          Showing {startRecord.toLocaleString()} to {endRecord.toLocaleString()} of{' '}
          {total.toLocaleString()} records
        </span>
      </div>

      <div className="pagination-controls">
        <div className="limit-selector">
          <label htmlFor="page-limit">Rows per page:</label>
          <select
            id="page-limit"
            value={limit}
            onChange={e => onLimitChange(Number(e.target.value))}
            disabled={isLoading}
          >
            <option value="25">25</option>
            <option value="50">50</option>
            <option value="100">100</option>
            <option value="250">250</option>
          </select>
        </div>

        <div className="pagination-buttons">
          <button
            onClick={() => onPageChange(1)}
            disabled={page === 1 || isLoading}
            title="Go to first page"
          >
            ⟨⟨
          </button>

          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1 || isLoading}
            title="Previous page"
          >
            ⟨
          </button>

          <span className="page-indicator">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={!hasMore || isLoading}
            title="Next page"
          >
            ⟩
          </button>

          <button
            onClick={() => onPageChange(totalPages)}
            disabled={!hasMore || isLoading}
            title="Go to last page"
          >
            ⟩⟩
          </button>
        </div>
      </div>
    </div>
  );
}
