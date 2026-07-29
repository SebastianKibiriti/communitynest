/**
 * HTTP Client with Authentication
 * Provides HTTP client with automatic token management and refresh
 */

import { JWTTokenManager, TokenRefreshManager, JWTUtils } from '../utils/jwt';

export interface HttpClientOptions {
  baseUrl?: string;
  timeout?: number;
  retries?: number;
}

export interface RequestOptions extends RequestInit {
  timeout?: number;
  skipAuth?: boolean;
  skipRefresh?: boolean;
}

/**
 * HTTP Client with automatic authentication and token refresh
 */
export class HttpClient {
  private baseUrl: string;
  private timeout: number;
  private retries: number;

  constructor(options: HttpClientOptions = {}) {
    this.baseUrl = options.baseUrl || '';
    this.timeout = options.timeout || 10000;
    this.retries = options.retries || 1;
  }

  /**
   * Make authenticated GET request
   */
  async get<T>(url: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(url, { ...options, method: 'GET' });
  }

  /**
   * Make authenticated POST request
   */
  async post<T>(url: string, data?: any, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
  }

  /**
   * Make authenticated PUT request
   */
  async put<T>(url: string, data?: any, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
  }

  /**
   * Make authenticated PATCH request
   */
  async patch<T>(url: string, data?: any, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(url, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
  }

  /**
   * Make authenticated DELETE request
   */
  async delete<T>(url: string, options: RequestOptions = {}): Promise<T> {
    return this.request<T>(url, { ...options, method: 'DELETE' });
  }

  /**
   * Make authenticated request with automatic token management
   */
  async request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const fullUrl = this.buildUrl(url);
    let attempt = 0;

    while (attempt <= this.retries) {
      try {
        // Ensure valid token if authentication is required
        if (!options.skipAuth && !options.skipRefresh) {
          const hasValidToken = await TokenRefreshManager.ensureValidToken();
          if (!hasValidToken) {
            throw new Error('Authentication required');
          }
        }

        // Prepare request options
        const requestOptions = await this.prepareRequestOptions(options);

        // Make request with timeout
        const response = await this.fetchWithTimeout(fullUrl, requestOptions);

        // Handle response
        if (response.ok) {
          return await this.parseResponse<T>(response);
        }

        // Handle authentication errors
        if (response.status === 401 && !options.skipRefresh) {
          const refreshed = await TokenRefreshManager.ensureValidToken();
          if (refreshed && attempt < this.retries) {
            attempt++;
            continue; // Retry with new token
          }
        }

        // Handle other errors
        const errorData = await this.parseErrorResponse(response);
        throw new HttpError(response.status, errorData.message, errorData);

      } catch (error) {
        if (attempt >= this.retries) {
          throw error;
        }
        attempt++;
      }
    }

    throw new Error('Max retries exceeded');
  }

  /**
   * Build full URL
   */
  private buildUrl(url: string): string {
    if (url.startsWith('http')) {
      return url;
    }
    return `${this.baseUrl}${url.startsWith('/') ? url : `/${url}`}`;
  }

  /**
   * Prepare request options with authentication headers
   */
  private async prepareRequestOptions(options: RequestOptions): Promise<RequestInit> {
    const headers: Record<string, string> = {
      ...options.headers as Record<string, string>
    };

    // Add authentication header if not skipped
    if (!options.skipAuth) {
      const accessToken = JWTTokenManager.getAccessToken();
      if (accessToken) {
        headers.Authorization = JWTUtils.formatAuthHeader(accessToken);
      }
    }

    return {
      ...options,
      headers
    };
  }

  /**
   * Fetch with timeout support
   */
  private async fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
    const timeout = (options as any).timeout || this.timeout;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timeout');
      }
      throw error;
    }
  }

  /**
   * Parse successful response
   */
  private async parseResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    
    return await response.text() as unknown as T;
  }

  /**
   * Parse error response
   */
  private async parseErrorResponse(response: Response): Promise<any> {
    try {
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        return await response.json();
      }
      
      return {
        message: await response.text() || response.statusText,
        status: response.status
      };
    } catch (error) {
      return {
        message: response.statusText || 'Unknown error',
        status: response.status
      };
    }
  }
}

/**
 * HTTP Error class
 */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: any
  ) {
    super(message);
    this.name = 'HttpError';
  }

  /**
   * Check if error is authentication related
   */
  isAuthError(): boolean {
    return this.status === 401 || this.status === 403;
  }

  /**
   * Check if error is client error (4xx)
   */
  isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /**
   * Check if error is server error (5xx)
   */
  isServerError(): boolean {
    return this.status >= 500;
  }
}

// Create default HTTP client instance
export const httpClient = new HttpClient();