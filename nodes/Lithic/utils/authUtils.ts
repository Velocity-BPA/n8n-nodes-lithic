/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IDataObject } from 'n8n-workflow';

/**
 * Auth Utilities
 *
 * Utilities for authentication and authorization operations.
 */

/**
 * Validate API key format
 */
export function validateApiKey(apiKey: string): boolean {
  // Lithic API keys are typically long alphanumeric strings
  return /^[a-zA-Z0-9_-]{32,}$/.test(apiKey);
}

/**
 * Mask sensitive data for logging
 */
export function maskSensitiveData(data: IDataObject): IDataObject {
  const sensitiveFields = [
    'api_key',
    'apiKey',
    'pan',
    'cvv',
    'pin',
    'secret',
    'webhook_secret',
    'webhookSecret',
  ];

  const masked: IDataObject = { ...data };

  for (const field of sensitiveFields) {
    if (masked[field]) {
      const value = String(masked[field]);
      masked[field] = value.substring(0, 4) + '****' + value.substring(value.length - 4);
    }
  }

  return masked;
}

/**
 * Check if environment is sandbox
 */
export function isSandbox(environment: string): boolean {
  return environment === 'sandbox';
}

/**
 * Check if environment is production
 */
export function isProduction(environment: string): boolean {
  return environment === 'production';
}

/**
 * Get environment display name
 */
export function getEnvironmentDisplayName(environment: string): string {
  switch (environment) {
    case 'production':
      return 'Production';
    case 'sandbox':
      return 'Sandbox';
    case 'custom':
      return 'Custom';
    default:
      return 'Unknown';
  }
}

/**
 * Build authorization header
 */
export function buildAuthHeader(apiKey: string): IDataObject {
  return {
    Authorization: apiKey,
  };
}

/**
 * Check if operation requires sandbox environment
 */
export function requiresSandbox(operation: string): boolean {
  const sandboxOperations = [
    'simulateAuthorization',
    'simulateAuthorizationAdvice',
    'simulateClearing',
    'simulateReturn',
    'simulateVoid',
    'simulateToken',
    'simulate3DS',
    'simulatePaymentRelease',
    'simulatePaymentReturn',
  ];

  return sandboxOperations.includes(operation);
}
