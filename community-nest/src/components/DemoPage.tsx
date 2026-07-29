/**
 * Demo Page Component
 * Shows both login and register forms for easy preview
 */

import React, { useState } from 'react';
import { LoginPage, RegisterPage } from './auth';
import { Button } from './ui';

export const DemoPage: React.FC = () => {
  const [currentView, setCurrentView] = useState<'login' | 'register'>('login');

  const handleAuthSuccess = () => {
    alert('Authentication successful! (This is just a demo)');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              CommunityNest Authentication Demo
            </h1>
            <div className="flex space-x-2">
              <Button
                variant={currentView === 'login' ? 'primary' : 'outline'}
                onClick={() => setCurrentView('login')}
              >
                Login Page
              </Button>
              <Button
                variant={currentView === 'register' ? 'primary' : 'outline'}
                onClick={() => setCurrentView('register')}
              >
                Register Page
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="py-8">
        {currentView === 'login' ? (
          <LoginPage onLoginSuccess={handleAuthSuccess} />
        ) : (
          <RegisterPage onRegistrationSuccess={handleAuthSuccess} />
        )}
      </div>

      {/* Info Panel */}
      <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-sm">
        <h3 className="font-semibold text-gray-900 mb-2">Demo Info</h3>
        <p className="text-sm text-gray-600 mb-2">
          This is a demo of the authentication system. The forms include:
        </p>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Real-time form validation</li>
          <li>• Social auth buttons (Google/Apple)</li>
          <li>• Role selection for registration</li>
          <li>• Responsive design</li>
          <li>• Error handling</li>
        </ul>
        <p className="text-xs text-gray-500 mt-2">
          Note: API calls will fail since there's no backend yet.
        </p>
      </div>
    </div>
  );
};