/**
 * Custom hook for fetching records with caching and state management.
 * Handles loading states, errors, and automatic retries.
 */

import { useState, useEffect, useCallback } from 'react';
import type { RecordsPageResponse } from '../types';
import { fetchRecords } from '../pages/RecordsPage/recordsApi';

interface UseRecordsQueryOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, unknown>;
}

interface UseRecordsQueryResult {
  data: RecordsPageResponse | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Simple in-memory cache for records queries
 * Key format: "page:limit:sortBy:sortOrder:filters"
 */
const cache = new Map<string, RecordsPageResponse>();

/**
 * Generate cache key from query parameters
 */
function getCacheKey(
  page: number,
  limit: number,
  sortBy: string,
  sortOrder: string,
  filters: Record<string, unknown>
): string {
  return `${page}:${limit}:${sortBy}:${sortOrder}:${JSON.stringify(filters)}`;
}

/**
 * Hook: Fetch records with automatic caching
 * Why: Caching prevents redundant API calls when navigating between pages.
 * When user filters/sorts, cache is used for previously visited pages.
 */
export function useRecordsQuery(options: UseRecordsQueryOptions = {}): UseRecordsQueryResult {
  const {
    page = 1,
    limit = 50,
    sortBy = 'createdDate',
    sortOrder = 'desc',
    filters = {},
  } = options;

  const [data, setData] = useState<RecordsPageResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const cacheKey = getCacheKey(page, limit, sortBy, sortOrder, filters);

  /**
   * Fetch data with error handling
   */
  const performFetch = useCallback(async () => {
    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached) {
      setData(cached);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await fetchRecords(page, limit, sortBy, sortOrder, filters);
      cache.set(cacheKey, result);
      setData(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error fetching records');
      setError(error);
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, sortBy, sortOrder, filters, cacheKey]);

  /**
   * Fetch on mount and when dependencies change
   */
  useEffect(() => {
    performFetch();
  }, [performFetch]);

  /**
   * Manual refetch function
   */
  const refetch = useCallback(async () => {
    // Clear cache for this query to force fresh data
    cache.delete(cacheKey);
    await performFetch();
  }, [cacheKey, performFetch]);

  return { data, isLoading, error, refetch };
}
