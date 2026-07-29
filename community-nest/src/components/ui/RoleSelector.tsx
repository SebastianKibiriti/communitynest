/**
 * Role Selector Component
 * Allows users to select between Buyer and Seller roles during registration
 */

import React from 'react';
import { UserRole } from '../../types/auth';

export interface RoleSelectorProps {
  value: UserRole | '';
  onChange: (role: UserRole) => void;
  error?: string;
  className?: string;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  value,
  onChange,
  error,
  className = ''
}) => {
  const roles = [
    {
      value: 'buyer' as UserRole,
      title: 'Home Buyer',
      description: 'I\'m looking to buy a home and want to explore neighborhoods',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 21l4-4 4 4" />
        </svg>
      )
    },
    {
      value: 'seller' as UserRole,
      title: 'Home Seller',
      description: 'I want to list my property and highlight community features',
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      )
    }
  ];

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        I am a...
      </label>
      
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {roles.map((role) => (
          <div key={role.value}>
            <label className="relative">
              <input
                type="radio"
                name="role"
                value={role.value}
                checked={value === role.value}
                onChange={() => onChange(role.value)}
                className="sr-only"
              />
              <div
                className={`
                  relative rounded-lg border p-4 cursor-pointer focus:outline-none transition-all
                  ${value === role.value
                    ? 'border-blue-500 ring-2 ring-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                  }
                  ${error ? 'border-red-300' : ''}
                `}
              >
                <div className="flex items-start">
                  <div className={`flex-shrink-0 ${value === role.value ? 'text-blue-600' : 'text-gray-400'}`}>
                    {role.icon}
                  </div>
                  <div className="ml-3 flex-1">
                    <div className={`text-sm font-medium ${value === role.value ? 'text-blue-900' : 'text-gray-900'}`}>
                      {role.title}
                    </div>
                    <div className={`text-sm ${value === role.value ? 'text-blue-700' : 'text-gray-500'}`}>
                      {role.description}
                    </div>
                  </div>
                </div>
                
                {value === role.value && (
                  <div className="absolute -inset-px rounded-lg border-2 border-blue-500 pointer-events-none" />
                )}
              </div>
            </label>
          </div>
        ))}
      </div>
      
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};