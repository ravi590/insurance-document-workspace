/**
 * Hook: Handle authorization failures and API errors
 * Provides a consistent error handling pattern for when backend rejects an operation
 */

import { useState, useCallback } from 'react';
import type { ApiError } from '../types';

interface ErrorState {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

interface UseAuthErrorHandlerResult {
  error: ErrorState | null;
  isAuthError: boolean;
  setError: (error: ApiError | Error | null) => void;
  clearError: () => void;
  handleApiError: (error: unknown) => void;
}

/**
 * Hook: Manage authorization and API error states
 * Why: Centralized error handling prevents duplicate error UI across components
 */
export function useAuthErrorHandler(): UseAuthErrorHandlerResult {
  const [error, setErrorState] = useState<ErrorState | null>(null);

  const isAuthError =
    error?.code === 'UNAUTHORIZED' || error?.code === 'FORBIDDEN' || error?.code === 'HTTP_401' || error?.code === 'HTTP_403';

  const setError = useCallback((err: ApiError | Error | null) => {
    if (!err) {
      setErrorState(null);
      return;
    }

    if ('code' in err) {
      // ApiError
      setErrorState({
        message: err.message,
        code: err.code,
        details: err.details,
      });
    } else {
      // Regular Error
      setErrorState({
        message: err.message,
        code: 'UNKNOWN_ERROR',
      });
    }
  }, []);

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const handleApiError = useCallback((error: unknown) => {
    if (error instanceof Error) {
      setError(error);
    } else {
      setError(new Error('Unknown error occurred'));
    }
  }, [setError]);

  return {
    error,
    isAuthError,
    setError,
    clearError,
    handleApiError,
  };
}
