/**
 * Authentication Validation Utilities
 * Provides validation functions for authentication forms and data
 */

import type {
  LoginFormData,
  RegisterFormData,
  FormValidationErrors,
} from '../types/auth';

/**
 * Email validation regex pattern
 * Validates standard email format
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Password validation requirements
 */
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

/**
 * Validation utility class for authentication forms
 */
export class AuthValidation {
  /**
   * Validate email format
   */
  static validateEmail(email: string): string | null {
    if (!email) {
      return 'Email is required';
    }

    if (!EMAIL_REGEX.test(email)) {
      return 'Please enter a valid email address';
    }

    return null;
  }

  /**
   * Validate password strength
   */
  static validatePassword(password: string): string | null {
    if (!password) {
      return 'Password is required';
    }

    if (password.length < PASSWORD_MIN_LENGTH) {
      return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long`;
    }

    if (!PASSWORD_REGEX.test(password)) {
      return 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character';
    }

    return null;
  }

  /**
   * Validate password confirmation
   */
  static validatePasswordConfirmation(
    password: string,
    confirmPassword: string
  ): string | null {
    if (!confirmPassword) {
      return 'Please confirm your password';
    }

    if (password !== confirmPassword) {
      return 'Passwords do not match';
    }

    return null;
  }

  /**
   * Validate user role
   */
  static validateRole(role: string): string | null {
    if (!role) {
      return 'Please select a role';
    }

    if (role !== 'buyer' && role !== 'seller') {
      return 'Please select a valid role (Buyer or Seller)';
    }

    return null;
  }

  /**
   * Validate login form data
   */
  static validateLoginForm(formData: LoginFormData): FormValidationErrors {
    const errors: FormValidationErrors = {};

    const emailError = this.validateEmail(formData.email);
    if (emailError) {
      errors.email = emailError;
    }

    const passwordError = this.validatePassword(formData.password);
    if (passwordError) {
      errors.password = passwordError;
    }

    return errors;
  }

  /**
   * Validate registration form data
   */
  static validateRegisterForm(
    formData: RegisterFormData
  ): FormValidationErrors {
    const errors: FormValidationErrors = {};

    const emailError = this.validateEmail(formData.email);
    if (emailError) {
      errors.email = emailError;
    }

    const passwordError = this.validatePassword(formData.password);
    if (passwordError) {
      errors.password = passwordError;
    }

    const confirmPasswordError = this.validatePasswordConfirmation(
      formData.password,
      formData.confirmPassword
    );
    if (confirmPasswordError) {
      errors.confirmPassword = confirmPasswordError;
    }

    const roleError = this.validateRole(formData.role);
    if (roleError) {
      errors.role = roleError;
    }

    return errors;
  }

  /**
   * Check if form has validation errors
   */
  static hasValidationErrors(errors: FormValidationErrors): boolean {
    return Object.keys(errors).length > 0;
  }

  /**
   * Sanitize email input
   */
  static sanitizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  /**
   * Validate and sanitize login credentials
   */
  static validateAndSanitizeLoginCredentials(formData: LoginFormData): {
    isValid: boolean;
    errors: FormValidationErrors;
    sanitizedData: LoginFormData;
  } {
    const sanitizedData: LoginFormData = {
      email: this.sanitizeEmail(formData.email),
      password: formData.password,
    };

    const errors = this.validateLoginForm(sanitizedData);
    const isValid = !this.hasValidationErrors(errors);

    return {
      isValid,
      errors,
      sanitizedData,
    };
  }

  /**
   * Validate and sanitize registration data
   */
  static validateAndSanitizeRegistrationData(formData: RegisterFormData): {
    isValid: boolean;
    errors: FormValidationErrors;
    sanitizedData: RegisterFormData;
  } {
    const sanitizedData: RegisterFormData = {
      email: this.sanitizeEmail(formData.email),
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      role: formData.role,
    };

    const errors = this.validateRegisterForm(sanitizedData);
    const isValid = !this.hasValidationErrors(errors);

    return {
      isValid,
      errors,
      sanitizedData,
    };
  }
}

/**
 * Authentication error message utilities
 */
export class AuthErrorMessages {
  /**
   * Get user-friendly error message for authentication errors
   */
  static getErrorMessage(errorCode: string): string {
    switch (errorCode) {
      case 'INVALID_CREDENTIALS':
        return 'Invalid email or password. Please try again.';
      case 'USER_NOT_FOUND':
        return 'No account found with this email address.';
      case 'USER_ALREADY_EXISTS':
        return 'An account with this email already exists.';
      case 'INVALID_TOKEN':
        return 'Your session is invalid. Please log in again.';
      case 'TOKEN_EXPIRED':
        return 'Your session has expired. Please log in again.';
      case 'INVALID_REFRESH_TOKEN':
        return 'Unable to refresh your session. Please log in again.';
      case 'SOCIAL_AUTH_FAILED':
        return 'Social authentication failed. Please try again.';
      case 'VALIDATION_ERROR':
        return 'Please check your input and try again.';
      case 'NETWORK_ERROR':
        return 'Network error. Please check your connection and try again.';
      case 'SERVER_ERROR':
        return 'Server error. Please try again later.';
      case 'UNAUTHORIZED':
        return 'You are not authorized to perform this action.';
      case 'FORBIDDEN':
        return 'Access denied. You do not have permission to access this resource.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }

  /**
   * Get error message with fallback
   */
  static getErrorMessageWithFallback(
    errorCode?: string,
    customMessage?: string
  ): string {
    if (customMessage) {
      return customMessage;
    }

    if (errorCode) {
      return this.getErrorMessage(errorCode);
    }

    return 'An unexpected error occurred. Please try again.';
  }
}
