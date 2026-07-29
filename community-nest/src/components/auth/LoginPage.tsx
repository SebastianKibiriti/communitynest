/**
 * Login Page Component
 * Provides user login functionality with email/password and social authentication
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Form, FormField, FormError } from '../ui/Form';
import { SocialAuthButtons, SocialDivider } from '../ui/SocialAuthButtons';
import { 
  LoginFormData, 
  FormValidationErrors, 
  AuthProvider,
  SocialAuthData,
  UserRole 
} from '../../types/auth';
import { AuthValidation, AuthErrorMessages } from '../../utils/auth-validation';
import { authService } from '../../services/auth.service';

export interface LoginPageProps {
  onLoginSuccess?: () => void;
  redirectTo?: string;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  redirectTo = '/'
}) => {
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: ''
  });
  
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string>('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors[name as keyof FormValidationErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    
    // Clear general error
    if (generalError) {
      setGeneralError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const validation = AuthValidation.validateAndSanitizeLoginCredentials(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    setGeneralError('');
    
    try {
      const result = await authService.login(validation.sanitizedData);
      
      if (result.success) {
        onLoginSuccess?.();
        // Navigation would be handled by parent component or router
      } else {
        const errorMessage = AuthErrorMessages.getErrorMessageWithFallback(
          result.error?.code,
          result.error?.message
        );
        setGeneralError(errorMessage);
      }
    } catch (error) {
      console.error('Login error:', error);
      setGeneralError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialAuth = async (provider: Exclude<AuthProvider, 'email'>) => {
    setIsLoading(true);
    setGeneralError('');
    
    try {
      // In a real implementation, this would integrate with the actual social auth SDKs
      // For now, we'll simulate the flow
      
      // This would typically involve:
      // 1. Opening social auth popup/redirect
      // 2. Getting auth token from provider
      // 3. Sending token to our backend
      
      // Placeholder implementation
      const mockSocialAuthData: SocialAuthData = {
        provider,
        token: 'mock-social-token',
        role: 'buyer' // This would be selected in a separate step or modal
      };
      
      const result = await authService.socialAuth(mockSocialAuthData);
      
      if (result.success) {
        onLoginSuccess?.();
      } else {
        const errorMessage = AuthErrorMessages.getErrorMessageWithFallback(
          result.error?.code,
          result.error?.message
        );
        setGeneralError(errorMessage);
      }
    } catch (error) {
      console.error('Social auth error:', error);
      setGeneralError('Social authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <svg
              className="h-6 w-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 21l4-4 4 4"
              />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Welcome back to CommunityNest
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to discover your perfect neighborhood
          </p>
        </div>
        
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <FormError message={generalError} className="mb-6" />
          
          <Form onSubmit={handleSubmit}>
            <FormField>
              <Input
                name="email"
                type="email"
                label="Email address"
                value={formData.email}
                onChange={handleInputChange}
                error={errors.email}
                placeholder="Enter your email"
                autoComplete="email"
                required
                fullWidth
                leftIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                }
              />
            </FormField>
            
            <FormField>
              <Input
                name="password"
                type="password"
                label="Password"
                value={formData.password}
                onChange={handleInputChange}
                error={errors.password}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                fullWidth
                leftIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                }
              />
            </FormField>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                  Remember me
                </label>
              </div>
              
              <div className="text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-blue-600 hover:text-blue-500"
                >
                  Forgot your password?
                </Link>
              </div>
            </div>
            
            <Button
              type="submit"
              isLoading={isLoading}
              fullWidth
              size="lg"
            >
              Sign in
            </Button>
          </Form>
          
          <SocialDivider className="mt-6" />
          
          <SocialAuthButtons
            onSocialAuth={handleSocialAuth}
            isLoading={isLoading}
            className="mt-6"
          />
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign up here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};