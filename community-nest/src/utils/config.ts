/**
 * Application configuration utility
 * Handles environment variables and provides type-safe access to configuration values
 */

export interface AppConfig {
  env: 'development' | 'staging' | 'production';
  api: {
    baseUrl: string;
    timeout: number;
  };
  external: {
    mapboxToken?: string;
    googlePlacesApiKey?: string;
  };
  auth: {
    jwtSecret?: string;
    googleClientId?: string;
    appleClientId?: string;
  };
  features: {
    analytics: boolean;
    premiumFeatures: boolean;
    reviews: boolean;
  };
  debug: {
    enabled: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
  };
}

const getEnvVar = (key: string, defaultValue?: string): string => {
  const value = import.meta.env[key];
  if (value === undefined && defaultValue === undefined) {
    console.warn(`Environment variable ${key} is not defined`);
    return '';
  }
  return value || defaultValue || '';
};

const getBooleanEnvVar = (key: string, defaultValue = false): boolean => {
  const value = import.meta.env[key];
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === 'true';
};

const getNumberEnvVar = (key: string, defaultValue: number): number => {
  const value = import.meta.env[key];
  if (value === undefined) return defaultValue;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
};

export const config: AppConfig = {
  env: getEnvVar('VITE_APP_ENV', 'development') as AppConfig['env'],
  api: {
    baseUrl: getEnvVar('VITE_API_BASE_URL', 'http://localhost:3000/api'),
    timeout: getNumberEnvVar('VITE_API_TIMEOUT', 10000),
  },
  external: {
    mapboxToken: getEnvVar('VITE_MAPBOX_ACCESS_TOKEN'),
    googlePlacesApiKey: getEnvVar('VITE_GOOGLE_PLACES_API_KEY'),
  },
  auth: {
    jwtSecret: getEnvVar('VITE_JWT_SECRET'),
    googleClientId: getEnvVar('VITE_GOOGLE_CLIENT_ID'),
    appleClientId: getEnvVar('VITE_APPLE_CLIENT_ID'),
  },
  features: {
    analytics: getBooleanEnvVar('VITE_ENABLE_ANALYTICS', false),
    premiumFeatures: getBooleanEnvVar('VITE_ENABLE_PREMIUM_FEATURES', true),
    reviews: getBooleanEnvVar('VITE_ENABLE_REVIEWS', true),
  },
  debug: {
    enabled: getBooleanEnvVar('VITE_DEBUG_MODE', false),
    logLevel: getEnvVar(
      'VITE_LOG_LEVEL',
      'info'
    ) as AppConfig['debug']['logLevel'],
  },
};

export default config;
