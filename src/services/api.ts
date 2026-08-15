/**
 * HTTP API client for backend communication.
 * Handles error responses, authentication tokens, and request/response logging.
 */

import type { ApiError } from '../types';

export interface RequestOptions {
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, unknown>;
}

class ApiClient {
  private baseUrl = 'http://localhost:3000/api'; // Mock API endpoint
  private token: string | null = null;

  /**
   * Set authentication token for subsequent requests
   */
  setToken(token: string) {
    this.token = token;
  }

  /**
   * Generic GET request
   */
  async get<T>(path: string, options?: RequestOptions): Promise<T> {
    const url = this.buildUrl(path, options?.params);
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(options?.headers),
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Generic POST request
   */
  async post<T>(path: string, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(path), {
      method: 'POST',
      headers: this.getHeaders(options?.headers),
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Generic PATCH request
   */
  async patch<T>(path: string, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(path), {
      method: 'PATCH',
      headers: this.getHeaders(options?.headers),
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Generic DELETE request
   */
  async delete<T>(path: string, options?: RequestOptions): Promise<T> {
    const response = await fetch(this.buildUrl(path), {
      method: 'DELETE',
      headers: this.getHeaders(options?.headers),
    });
    return this.handleResponse<T>(response);
  }

  /**
   * Fetch binary data (e.g., PDF document)
   * Important: Binary data is NOT stored in React state; it's managed by DocumentService.
   */
  async getBlob(path: string, options?: RequestOptions): Promise<Blob> {
    const url = this.buildUrl(path, options?.params);
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(options?.headers),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw this.parseError(error, response.status);
    }

    return response.blob();
  }

  /**
   * Build full URL with query parameters
   */
  private buildUrl(path: string, params?: Record<string, unknown>): string {
    const url = new URL(`${this.baseUrl}${path}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }
    return url.toString();
  }

  /**
   * Build request headers with auth token
   */
  private getHeaders(customHeaders?: Record<string, string>): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  /**
   * Handle API response and errors
   */
  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw this.parseError(error, response.status);
    }

    const contentType = response.headers.get('content-type');
    if (contentType?.includes('application/json')) {
      return response.json() as Promise<T>;
    }

    return (await response.text()) as T;
  }

  /**
   * Parse API error response
   */
  private parseError(error: unknown, status: number): ApiError {
    if (typeof error === 'object' && error !== null && 'code' in error) {
      return error as ApiError;
    }

    return {
      code: `HTTP_${status}`,
      message: `Request failed with status ${status}`,
      details: { originalError: error },
    };
  }
}

// Singleton API client instance
export const api = new ApiClient();
