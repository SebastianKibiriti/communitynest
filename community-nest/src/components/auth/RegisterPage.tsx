/**
 * Register Page Component
 * Provides user registration functionality with role selection and social authentication
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Form, FormField, FormError, FormSuccess } from '../ui/Form';
import { RoleSelector } from '../ui/RoleSelector';
import { SocialAuthButtons, SocialDivider } from '../ui/SocialAuthButtons';
import { 
  RegisterFormData, 
  FormValidationErrors, 
  AuthProvider,
  SocialAuthData,
  UserRole 
} from '../../types/auth';
import { AuthValidation, AuthErrorMessages } from '../../utils/auth-validation';
import { authService } from '../../services/auth.service';

export interface RegisterPageProps {
  onRegistrationSuccess?: () => void;
  redirectTo?: string;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
  onRegistrationSuccess,
  redirectTo = '/'
}) => {
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    role: '' as UserRole
  });
  
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [generalError, setGeneralError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors[name as keyof FormValidationErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
    
    // Clear general error and success message
    if (generalError) {
      setGeneralError('');
    }
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleRoleChange = (role: UserRole) => {
    setFormData(prev => ({ ...prev, role }));
    
    // Clear role error
    if (errors.role) {
      setErrors(prev => ({ ...prev, role: undefined }));
    }
    
    // Clear general error
    if (generalError) {
      setGeneralError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form
    const validation = AuthValidation.validateAndSanitizeRegistrationData(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    setGeneralError('');
    setSuccessMessage('');
    
    try {
      const result = await authService.register({
        email: validation.sanitizedData.email,
        password: validation.sanitizedData.password,
        confirmPassword: validation.sanitizedData.confirmPassword,
        role: validation.sanitizedData.role
      });
      
      if (result.success) {
        setSuccessMessage('Account created successfully! Welcome to CommunityNest.');
        setTimeout(() => {
          onRegistrationSuccess?.();
        }, 1500);
      } else {
        const errorMessage = AuthErrorMessages.getErrorMessageWithFallback(
          result.error?.code,
          result.error?.message
        );
        setGeneralError(errorMessage);
      }
    } catch (error) {
      console.error('Registration error:', error);
      setGeneralError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialAuth = async (provider: Exclude<AuthProvider, 'email'>) => {
    setIsLoading(true);
    setGeneralError('');
    setSuccessMessage('');
    
    try {
      // In a real implementation, this would integrate with the actual social auth SDKs
      // For social registration, we'd need to collect the role first
      
      // This would typically involve:
      // 1. Opening social auth popup/redirect
      // 2. Getting auth token from provider
      // 3. Showing role selection modal
      // 4. Sending token and role to our backend
      
      // For now, we'll show an alert asking for role selection
      const role = window.confirm('Click OK for Buyer, Cancel for Seller') ? 'buyer' : 'seller';
      
      const mockSocialAuthData: SocialAuthData = {
        provider,
        token: 'mock-social-token',
        role: role as UserRole
      };
      
      const result = await authService.socialAuth(mockSocialAuthData);
      
      if (result.success) {
        setSuccessMessage('Account created successfully! Welcome to CommunityNest.');
        setTimeout(() => {
          onRegistrationSuccess?.();
        }, 1500);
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
            Join CommunityNest
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Create your account to start exploring neighborhoods
          </p>
        </div>
        
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <FormError message={generalError} className="mb-6" />
          <FormSuccess message={successMessage} className="mb-6" />
          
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
                placeholder="Create a strong password"
                autoComplete="new-password"
                required
                fullWidth
                helperText="Must be at least 8 characters with uppercase, lowercase, number, and special character"
                leftIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                }
              />
            </FormField>
            
            <FormField>
              <Input
                name="confirmPassword"
                type="password"
                label="Confirm password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                error={errors.confirmPassword}
                placeholder="Confirm your password"
                autoComplete="new-password"
                required
                fullWidth
                leftIcon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
              />
            </FormField>
            
            <FormField>
              <RoleSelector
                value={formData.role}
                onChange={handleRoleChange}
                error={errors.role}
              />
            </FormField>
            
            <div className="flex items-center">
              <input
                id="terms"
                name="terms"
                type="checkbox"
                required
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-gray-900">
                I agree to the{' '}
                <Link to="/terms" className="text-blue-600 hover:text-blue-500">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-blue-600 hover:text-blue-500">
                  Privacy Policy
                </Link>
              </label>
            </div>
            
            <Button
              type="submit"
              isLoading={isLoading}
              fullWidth
              size="lg"
            >
              Create account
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
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};