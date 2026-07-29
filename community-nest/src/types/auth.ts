/**
 * Authentication Types and Interfaces
 * Defines core types for user authentication, JWT handling, and auth service contracts
 */

// User role enumeration
export type UserRole = 'buyer' | 'seller';

// Authentication provider types
export type AuthProvider = 'google' | 'apple' | 'email';

// User interface based on requirements 4.1, 4.3
export interface User {
  id: string;
  email: string;
  role: UserRole;
  preferences?: UserPreferences;
  createdAt: string;
  updatedAt: string;
  isVerified: boolean;
}

// User preferences interface
export interface UserPreferences {
  priorityCrimeLevel?: 'red' | 'orange' | 'green';
  priorityCleanlinessLevel?: 'red' | 'orange' | 'green';
  maxDriveTime?: number;
  requiredAmenities?: string[];
  notificationSettings?: NotificationSettings;
}

// Notification settings interface
export interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  newListings: boolean;
  priceDrops: boolean;
  savedSearchAlerts: boolean;
}

// Login credentials interface
export interface LoginCredentials {
  email: string;
  password: string;
}

// Registration data interface
export interface UserRegistration {
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  preferences?: Partial<UserPreferences>;
}

// Social authentication data
export interface SocialAuthData {
  provider: Exclude<AuthProvider, 'email'>;
  token: string;
  role: UserRole;
}

// Authentication result interface
export interface AuthResult {
  success: boolean;
  user?: User;
  accessToken?: string;
  refreshToken?: string;
  expiresIn?: number;
  error?: AuthError;
}

// JWT token payload interface
export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

// Token pair interface
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// Authentication error types
export interface AuthError {
  code: AuthErrorCode;
  message: string;
  details?: any;
}

// Authentication error codes
export const AuthErrorCode = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS: 'USER_ALREADY_EXISTS',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  SOCIAL_AUTH_FAILED: 'SOCIAL_AUTH_FAILED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN'
} as const;

export type AuthErrorCode = typeof AuthErrorCode[keyof typeof AuthErrorCode];

// Authentication service interface
export interface AuthService {
  // Core authentication methods
  register(userData: UserRegistration): Promise<AuthResult>;
  login(credentials: LoginCredentials): Promise<AuthResult>;
  socialAuth(authData: SocialAuthData): Promise<AuthResult>;
  logout(userId: string): Promise<void>;
  
  // Token management
  refreshToken(refreshToken: string): Promise<AuthResult>;
  validateToken(token: string): Promise<boolean>;
  
  // User management
  getCurrentUser(): Promise<User | null>;
  updateUserPreferences(userId: string, preferences: Partial<UserPreferences>): Promise<void>;
}

// Authentication context interface for React context
export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthResult>;
  register: (userData: UserRegistration) => Promise<AuthResult>;
  socialAuth: (authData: SocialAuthData) => Promise<AuthResult>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<AuthResult>;
}

// Form validation interfaces
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

// Form validation errors
export interface FormValidationErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  role?: string;
  general?: string;
}