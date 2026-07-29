/**
 * JWT Token Handling Utilities
 * Provides utilities for JWT token management, storage, and validation
 */

import type { JWTPayload, TokenPair } from '../types/auth';

// Token storage keys
const ACCESS_TOKEN_KEY = 'community_nest_access_token';
const REFRESH_TOKEN_KEY = 'community_nest_refresh_token';
const TOKEN_EXPIRY_KEY = 'community_nest_token_expiry';

/**
 * JWT Token Manager Class
 * Handles token storage, retrieval, and validation in the browser
 */
export class JWTTokenManager {
  /**
   * Store token pair in localStorage
   */
  static storeTokens(tokenPair: TokenPair): void {
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, tokenPair.accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, tokenPair.refreshToken);
      
      // Calculate and store expiry timestamp
      const expiryTime = Date.now() + (tokenPair.expiresIn * 1000);
      localStorage.setItem(TOKEN_EXPIRY_KEY, expiryTime.toString());
    } catch (error) {
      console.error('Failed to store tokens:', error);
    }
  }

  /**
   * Retrieve access token from localStorage
   */
  static getAccessToken(): string | null {
    try {
      return localStorage.getItem(ACCESS_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to retrieve access token:', error);
      return null;
    }
  }

  /**
   * Retrieve refresh token from localStorage
   */
  static getRefreshToken(): string | null {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to retrieve refresh token:', error);
      return null;
    }
  }

  /**
   * Check if access token is expired
   */
  static isTokenExpired(): boolean {
    try {
      const expiryTime = localStorage.getItem(TOKEN_EXPIRY_KEY);
      if (!expiryTime) return true;
      
      return Date.now() >= parseInt(expiryTime);
    } catch (error) {
      console.error('Failed to check token expiry:', error);
      return true;
    }
  }

  /**
   * Clear all stored tokens
   */
  static clearTokens(): void {
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(TOKEN_EXPIRY_KEY);
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  /**
   * Check if user has valid tokens
   */
  static hasValidTokens(): boolean {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    
    return !!(accessToken && refreshToken && !this.isTokenExpired());
  }

  /**
   * Get token pair from storage
   */
  static getTokenPair(): TokenPair | null {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    const expiryTime = localStorage.getItem(TOKEN_EXPIRY_KEY);
    
    if (!accessToken || !refreshToken || !expiryTime) {
      return null;
    }
    
    const expiresIn = Math.max(0, Math.floor((parseInt(expiryTime) - Date.now()) / 1000));
    
    return {
      accessToken,
      refreshToken,
      expiresIn
    };
  }
}

/**
 * JWT Token Utilities
 * Provides utility functions for JWT token manipulation
 */
export class JWTUtils {
  /**
   * Decode JWT token payload without verification
   * Note: This is for client-side payload extraction only
   * Server-side verification is required for security
   */
  static decodePayload(token: string): JWTPayload | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }
      
      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decoded) as JWTPayload;
    } catch (error) {
      console.error('Failed to decode JWT payload:', error);
      return null;
    }
  }

  /**
   * Check if token is expired based on payload
   */
  static isTokenExpiredByPayload(token: string): boolean {
    const payload = this.decodePayload(token);
    if (!payload || !payload.exp) {
      return true;
    }
    
    return Date.now() >= payload.exp * 1000;
  }

  /**
   * Get user ID from token payload
   */
  static getUserIdFromToken(token: string): string | null {
    const payload = this.decodePayload(token);
    return payload?.userId || null;
  }

  /**
   * Get user role from token payload
   */
  static getUserRoleFromToken(token: string): string | null {
    const payload = this.decodePayload(token);
    return payload?.role || null;
  }

  /**
   * Format Authorization header value
   */
  static formatAuthHeader(token: string): string {
    return `Bearer ${token}`;
  }

  /**
   * Extract token from Authorization header
   */
  static extractTokenFromHeader(authHeader: string): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    
    return authHeader.substring(7);
  }
}

/**
 * Token refresh utility
 * Handles automatic token refresh logic
 */
export class TokenRefreshManager {
  private static refreshPromise: Promise<boolean> | null = null;
  private static refreshCallback: (() => Promise<boolean>) | null = null;

  /**
   * Set the refresh callback function
   */
  static setRefreshCallback(callback: () => Promise<boolean>): void {
    this.refreshCallback = callback;
  }

  /**
   * Attempt to refresh tokens if needed
   * Returns true if tokens are valid or successfully refreshed
   */
  static async ensureValidToken(): Promise<boolean> {
    // If tokens are still valid, no refresh needed
    if (JWTTokenManager.hasValidTokens()) {
      return true;
    }

    // If no refresh callback is set, cannot refresh
    if (!this.refreshCallback) {
      return false;
    }

    // If refresh is already in progress, wait for it
    if (this.refreshPromise) {
      return await this.refreshPromise;
    }

    // Start refresh process
    this.refreshPromise = this.performRefresh();
    const result = await this.refreshPromise;
    this.refreshPromise = null;
    
    return result;
  }

  /**
   * Perform the actual token refresh
   */
  private static async performRefresh(): Promise<boolean> {
    try {
      if (!this.refreshCallback) {
        return false;
      }
      
      return await this.refreshCallback();
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  /**
   * Clear refresh state
   */
  static clearRefreshState(): void {
    this.refreshPromise = null;
    this.refreshCallback = null;
  }
}