/**
 * Authentication Service Implementation
 * Handles user authentication, registration, token management, and social auth
 */

import type {
  AuthService,
  AuthResult,
  LoginCredentials,
  UserRegistration,
  SocialAuthData,
  User,
  UserPreferences,
  AuthError,
  TokenPair
} from '../types/auth';
import { AuthErrorCode } from '../types/auth';
import { JWTTokenManager, TokenRefreshManager } from '../utils/jwt';
import { AuthValidation } from '../utils/auth-validation';
import { config } from '../utils/config';

/**
 * Authentication Service Implementation
 * Provides complete authentication functionality for the CommunityNest platform
 */
export class AuthServiceImpl implements AuthService {
  private readonly baseUrl: string;
  private currentUser: User | null = null;

  constructor() {
    this.baseUrl = config.apiUrl || 'http://localhost:3001/api';
    
    // Set up token refresh callback
    TokenRefreshManager.setRefreshCallback(async () => {
      const result = await this.performTokenRefresh();
      return result.success;
    });
  }

  /**
   * Register a new user account
   */
  async register(userData: UserRegistration): Promise<AuthResult> {
    try {
      // Validate registration data
      const validation = AuthValidation.validateAndSanitizeRegistrationData({
        email: userData.email,
        password: userData.password,
        confirmPassword: userData.confirmPassword,
        role: userData.role
      });

      if (!validation.isValid) {
        return {
          success: false,
          error: {
            code: AuthErrorCode.VALIDATION_ERROR,
            message: 'Validation failed',
            details: validation.errors
          }
        };
      }

      // Prepare registration payload
      const registrationPayload = {
        email: validation.sanitizedData.email,
        password: validation.sanitizedData.password,
        role: validation.sanitizedData.role,
        preferences: userData.preferences || {}
      };

      // Make API request
      const response = await fetch(`${this.baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(registrationPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        return this.handleAuthError(data);
      }

      // Store tokens and set current user
      if (data.accessToken && data.refreshToken) {
        const tokenPair: TokenPair = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn || 3600
        };
        
        JWTTokenManager.storeTokens(tokenPair);
        this.currentUser = data.user;
      }

      return {
        success: true,
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn
      };

    } catch (error) {
      console.error('Registration error:', error);
      return this.handleNetworkError(error);
    }
  }

  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    try {
      // Validate login credentials
      const validation = AuthValidation.validateAndSanitizeLoginCredentials(credentials);

      if (!validation.isValid) {
        return {
          success: false,
          error: {
            code: AuthErrorCode.VALIDATION_ERROR,
            message: 'Validation failed',
            details: validation.errors
          }
        };
      }

      // Make API request
      const response = await fetch(`${this.baseUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(validation.sanitizedData)
      });

      const data = await response.json();

      if (!response.ok) {
        return this.handleAuthError(data);
      }

      // Store tokens and set current user
      if (data.accessToken && data.refreshToken) {
        const tokenPair: TokenPair = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn || 3600
        };
        
        JWTTokenManager.storeTokens(tokenPair);
        this.currentUser = data.user;
      }

      return {
        success: true,
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn
      };

    } catch (error) {
      console.error('Login error:', error);
      return this.handleNetworkError(error);
    }
  }

  /**
   * Social authentication (Google, Apple)
   */
  async socialAuth(authData: SocialAuthData): Promise<AuthResult> {
    try {
      // Validate social auth data
      if (!authData.token || !authData.provider || !authData.role) {
        return {
          success: false,
          error: {
            code: AuthErrorCode.VALIDATION_ERROR,
            message: 'Invalid social authentication data'
          }
        };
      }

      // Make API request
      const response = await fetch(`${this.baseUrl}/auth/social`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(authData)
      });

      const data = await response.json();

      if (!response.ok) {
        return this.handleAuthError(data);
      }

      // Store tokens and set current user
      if (data.accessToken && data.refreshToken) {
        const tokenPair: TokenPair = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn || 3600
        };
        
        JWTTokenManager.storeTokens(tokenPair);
        this.currentUser = data.user;
      }

      return {
        success: true,
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn
      };

    } catch (error) {
      console.error('Social auth error:', error);
      return this.handleNetworkError(error);
    }
  }

  /**
   * Logout user and cleanup tokens
   */
  async logout(userId: string): Promise<void> {
    try {
      const accessToken = JWTTokenManager.getAccessToken();
      
      if (accessToken) {
        // Notify server about logout
        await fetch(`${this.baseUrl}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          },
          body: JSON.stringify({ userId })
        });
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local cleanup even if server request fails
    } finally {
      // Always cleanup local state
      this.performLocalLogout();
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<AuthResult> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ refreshToken })
      });

      const data = await response.json();

      if (!response.ok) {
        // If refresh fails, logout user
        this.performLocalLogout();
        return this.handleAuthError(data);
      }

      // Store new tokens
      if (data.accessToken && data.refreshToken) {
        const tokenPair: TokenPair = {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn || 3600
        };
        
        JWTTokenManager.storeTokens(tokenPair);
        
        // Update current user if provided
        if (data.user) {
          this.currentUser = data.user;
        }
      }

      return {
        success: true,
        user: data.user || this.currentUser,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        expiresIn: data.expiresIn
      };

    } catch (error) {
      console.error('Token refresh error:', error);
      this.performLocalLogout();
      return this.handleNetworkError(error);
    }
  }

  /**
   * Validate access token
   */
  async validateToken(token: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  }

  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User | null> {
    // Return cached user if available
    if (this.currentUser) {
      return this.currentUser;
    }

    // Try to get user from valid token
    const accessToken = JWTTokenManager.getAccessToken();
    if (!accessToken || JWTTokenManager.isTokenExpired()) {
      return null;
    }

    try {
      const response = await fetch(`${this.baseUrl}/auth/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (response.ok) {
        const userData = await response.json();
        this.currentUser = userData.user;
        return this.currentUser;
      }
    } catch (error) {
      console.error('Get current user error:', error);
    }

    return null;
  }

  /**
   * Update user preferences
   */
  async updateUserPreferences(userId: string, preferences: Partial<UserPreferences>): Promise<void> {
    const accessToken = JWTTokenManager.getAccessToken();
    
    if (!accessToken) {
      throw new Error('No access token available');
    }

    try {
      const response = await fetch(`${this.baseUrl}/users/${userId}/preferences`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(preferences)
      });

      if (!response.ok) {
        throw new Error('Failed to update user preferences');
      }

      // Update cached user preferences
      if (this.currentUser && this.currentUser.id === userId) {
        this.currentUser.preferences = {
          ...this.currentUser.preferences,
          ...preferences
        };
      }
    } catch (error) {
      console.error('Update preferences error:', error);
      throw error;
    }
  }

  /**
   * Perform token refresh using stored refresh token
   */
  private async performTokenRefresh(): Promise<AuthResult> {
    const refreshToken = JWTTokenManager.getRefreshToken();
    
    if (!refreshToken) {
      return {
        success: false,
        error: {
          code: AuthErrorCode.INVALID_REFRESH_TOKEN,
          message: 'No refresh token available'
        }
      };
    }

    return await this.refreshToken(refreshToken);
  }

  /**
   * Perform local logout cleanup
   */
  private performLocalLogout(): void {
    JWTTokenManager.clearTokens();
    TokenRefreshManager.clearRefreshState();
    this.currentUser = null;
  }

  /**
   * Handle authentication errors from API responses
   */
  private handleAuthError(errorData: any): AuthResult {
    const errorCode = errorData.error?.code || AuthErrorCode.SERVER_ERROR;
    const errorMessage = errorData.error?.message || 'Authentication failed';
    
    return {
      success: false,
      error: {
        code: errorCode,
        message: errorMessage,
        details: errorData.error?.details
      }
    };
  }

  /**
   * Handle network and unexpected errors
   */
  private handleNetworkError(error: any): AuthResult {
    return {
      success: false,
      error: {
        code: AuthErrorCode.NETWORK_ERROR,
        message: 'Network error occurred',
        details: error.message
      }
    };
  }
}

// Create and export singleton instance
export const authService = new AuthServiceImpl();