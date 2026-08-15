/**
 * Custom hook for pagination state management.
 * Handles current page, page size, and navigation.
 */

import { useState, useCallback } from 'react';

interface UsePaginationOptions {
  initialPage?: number;
  initialLimit?: number;
}

interface UsePaginationResult {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  goToFirstPage: () => void;
  goToNextPage: (hasMore: boolean) => void;
  goToPreviousPage: () => void;
}

/**
 * Hook: Manage pagination state
 */
export function usePagination(options: UsePaginationOptions = {}): UsePaginationResult {
  const { initialPage = 1, initialLimit = 50 } = options;

  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);

  const goToFirstPage = useCallback(() => {
    setPage(1);
  }, []);

  const goToNextPage = useCallback((hasMore: boolean) => {
    if (hasMore) {
      setPage(prev => prev + 1);
    }
  }, []);

  const goToPreviousPage = useCallback(() => {
    setPage(prev => Math.max(1, prev - 1));
  }, []);

  return {
    page,
    limit,
    setPage,
    setLimit,
    goToFirstPage,
    goToNextPage,
    goToPreviousPage,
  };
}
