/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { NodeOperationError, INode, IDataObject } from 'n8n-workflow';

/**
 * Validation Utilities
 *
 * Input validation and error handling utilities.
 */

/**
 * Validate required field
 */
export function validateRequired(
  node: INode,
  value: unknown,
  fieldName: string,
): void {
  if (value === undefined || value === null || value === '') {
    throw new NodeOperationError(node, `${fieldName} is required`);
  }
}

/**
 * Validate UUID/token format
 */
export function validateToken(
  node: INode,
  token: string,
  fieldName: string,
): void {
  if (!/^[a-f0-9-]{36}$/.test(token)) {
    throw new NodeOperationError(node, `Invalid ${fieldName} format. Expected UUID format.`);
  }
}

/**
 * Validate positive integer
 */
export function validatePositiveInteger(
  node: INode,
  value: number,
  fieldName: string,
): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new NodeOperationError(node, `${fieldName} must be a positive integer`);
  }
}

/**
 * Validate amount (in cents)
 */
export function validateAmount(
  node: INode,
  amount: number,
  fieldName: string,
): void {
  if (!Number.isInteger(amount) || amount < 0) {
    throw new NodeOperationError(
      node,
      `${fieldName} must be a positive integer representing cents`,
    );
  }
}

/**
 * Validate email format
 */
export function validateEmail(
  node: INode,
  email: string,
  fieldName: string,
): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new NodeOperationError(node, `Invalid ${fieldName} format`);
  }
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(
  node: INode,
  phone: string,
  fieldName: string,
): void {
  // Allow digits, spaces, dashes, parentheses, and leading +
  const phoneRegex = /^\+?[\d\s\-()]{10,20}$/;
  if (!phoneRegex.test(phone)) {
    throw new NodeOperationError(
      node,
      `Invalid ${fieldName} format. Expected E.164 format or similar.`,
    );
  }
}

/**
 * Validate date format (YYYY-MM-DD)
 */
export function validateDate(
  node: INode,
  date: string,
  fieldName: string,
): void {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(date)) {
    throw new NodeOperationError(node, `Invalid ${fieldName} format. Expected YYYY-MM-DD.`);
  }

  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) {
    throw new NodeOperationError(node, `Invalid ${fieldName}. Not a valid date.`);
  }
}

/**
 * Validate datetime format (ISO 8601)
 */
export function validateDateTime(
  node: INode,
  datetime: string,
  fieldName: string,
): void {
  const parsed = new Date(datetime);
  if (isNaN(parsed.getTime())) {
    throw new NodeOperationError(
      node,
      `Invalid ${fieldName} format. Expected ISO 8601 datetime.`,
    );
  }
}

/**
 * Validate enum value
 */
export function validateEnum(
  node: INode,
  value: string,
  allowedValues: string[],
  fieldName: string,
): void {
  if (!allowedValues.includes(value)) {
    throw new NodeOperationError(
      node,
      `Invalid ${fieldName}. Must be one of: ${allowedValues.join(', ')}`,
    );
  }
}

/**
 * Validate country code (ISO 3166-1 alpha-2)
 */
export function validateCountryCode(
  node: INode,
  code: string,
  fieldName: string,
): void {
  if (!/^[A-Z]{2}$/.test(code)) {
    throw new NodeOperationError(
      node,
      `Invalid ${fieldName}. Expected 2-letter ISO country code.`,
    );
  }
}

/**
 * Validate currency code (ISO 4217)
 */
export function validateCurrencyCode(
  node: INode,
  code: string,
  fieldName: string,
): void {
  if (!/^[A-Z]{3}$/.test(code)) {
    throw new NodeOperationError(
      node,
      `Invalid ${fieldName}. Expected 3-letter ISO currency code.`,
    );
  }
}

/**
 * Validate routing number
 */
export function validateRoutingNumber(
  node: INode,
  routingNumber: string,
  fieldName: string,
): void {
  if (!/^\d{9}$/.test(routingNumber)) {
    throw new NodeOperationError(node, `Invalid ${fieldName}. Expected 9-digit routing number.`);
  }
}

/**
 * Validate account number
 */
export function validateAccountNumber(
  node: INode,
  accountNumber: string,
  fieldName: string,
): void {
  if (!/^\d{4,17}$/.test(accountNumber)) {
    throw new NodeOperationError(
      node,
      `Invalid ${fieldName}. Expected 4-17 digit account number.`,
    );
  }
}

/**
 * Validate SSN (last 4 digits)
 */
export function validateSSNLast4(
  node: INode,
  ssn: string,
  fieldName: string,
): void {
  if (!/^\d{4}$/.test(ssn)) {
    throw new NodeOperationError(node, `Invalid ${fieldName}. Expected last 4 digits of SSN.`);
  }
}

/**
 * Validate MCC code
 */
export function validateMCC(
  node: INode,
  mcc: string,
  fieldName: string,
): void {
  if (!/^\d{4}$/.test(mcc)) {
    throw new NodeOperationError(node, `Invalid ${fieldName}. Expected 4-digit MCC code.`);
  }
}

/**
 * Sanitize input for safe use
 */
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '');
}

/**
 * Build validated payload
 */
export function buildValidatedPayload(
  node: INode,
  params: IDataObject,
  schema: Record<string, { required?: boolean; type?: string; validate?: (value: unknown) => void }>,
): IDataObject {
  const payload: IDataObject = {};

  for (const [key, config] of Object.entries(schema)) {
    const value = params[key];

    if (config.required && (value === undefined || value === null || value === '')) {
      throw new NodeOperationError(node, `${key} is required`);
    }

    if (value !== undefined && value !== null && value !== '') {
      if (config.validate) {
        config.validate(value);
      }
      payload[key] = value;
    }
  }

  return payload;
}
