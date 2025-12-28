/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

/**
 * Transaction Types
 *
 * Defines transaction types, statuses, and result codes for Lithic transactions.
 */

export const TRANSACTION_TYPES = {
  AUTHORIZATION: 'AUTHORIZATION',
  AUTHORIZATION_ADVICE: 'AUTHORIZATION_ADVICE',
  AUTHORIZATION_EXPIRY: 'AUTHORIZATION_EXPIRY',
  AUTHORIZATION_REVERSAL: 'AUTHORIZATION_REVERSAL',
  BALANCE_INQUIRY: 'BALANCE_INQUIRY',
  CLEARING: 'CLEARING',
  CORRECTION_CREDIT: 'CORRECTION_CREDIT',
  CORRECTION_DEBIT: 'CORRECTION_DEBIT',
  CREDIT_AUTHORIZATION: 'CREDIT_AUTHORIZATION',
  CREDIT_AUTHORIZATION_ADVICE: 'CREDIT_AUTHORIZATION_ADVICE',
  FINANCIAL_AUTHORIZATION: 'FINANCIAL_AUTHORIZATION',
  FINANCIAL_CREDIT_AUTHORIZATION: 'FINANCIAL_CREDIT_AUTHORIZATION',
  RETURN: 'RETURN',
  RETURN_REVERSAL: 'RETURN_REVERSAL',
  VOID: 'VOID',
} as const;

export type TransactionType = (typeof TRANSACTION_TYPES)[keyof typeof TRANSACTION_TYPES];

export const TRANSACTION_TYPE_OPTIONS = [
  {
    name: 'Authorization',
    value: 'AUTHORIZATION',
    description: 'Initial authorization request',
  },
  {
    name: 'Authorization Advice',
    value: 'AUTHORIZATION_ADVICE',
    description: 'Advice message for authorization',
  },
  {
    name: 'Authorization Expiry',
    value: 'AUTHORIZATION_EXPIRY',
    description: 'Authorization has expired',
  },
  {
    name: 'Authorization Reversal',
    value: 'AUTHORIZATION_REVERSAL',
    description: 'Reversal of authorization',
  },
  {
    name: 'Balance Inquiry',
    value: 'BALANCE_INQUIRY',
    description: 'Card balance inquiry',
  },
  {
    name: 'Clearing',
    value: 'CLEARING',
    description: 'Settlement of authorization',
  },
  {
    name: 'Correction Credit',
    value: 'CORRECTION_CREDIT',
    description: 'Credit correction',
  },
  {
    name: 'Correction Debit',
    value: 'CORRECTION_DEBIT',
    description: 'Debit correction',
  },
  {
    name: 'Credit Authorization',
    value: 'CREDIT_AUTHORIZATION',
    description: 'Credit transaction authorization',
  },
  {
    name: 'Credit Authorization Advice',
    value: 'CREDIT_AUTHORIZATION_ADVICE',
    description: 'Credit authorization advice',
  },
  {
    name: 'Financial Authorization',
    value: 'FINANCIAL_AUTHORIZATION',
    description: 'Financial authorization (combined auth and clearing)',
  },
  {
    name: 'Financial Credit Authorization',
    value: 'FINANCIAL_CREDIT_AUTHORIZATION',
    description: 'Financial credit authorization',
  },
  {
    name: 'Return',
    value: 'RETURN',
    description: 'Return/refund transaction',
  },
  {
    name: 'Return Reversal',
    value: 'RETURN_REVERSAL',
    description: 'Reversal of return',
  },
  {
    name: 'Void',
    value: 'VOID',
    description: 'Void transaction',
  },
];

export const TRANSACTION_STATUS = {
  DECLINED: 'DECLINED',
  EXPIRED: 'EXPIRED',
  PENDING: 'PENDING',
  SETTLED: 'SETTLED',
  VOIDED: 'VOIDED',
} as const;

export type TransactionStatus = (typeof TRANSACTION_STATUS)[keyof typeof TRANSACTION_STATUS];

export const TRANSACTION_STATUS_OPTIONS = [
  { name: 'Declined', value: 'DECLINED', description: 'Transaction was declined' },
  { name: 'Expired', value: 'EXPIRED', description: 'Transaction has expired' },
  { name: 'Pending', value: 'PENDING', description: 'Transaction is pending' },
  { name: 'Settled', value: 'SETTLED', description: 'Transaction has settled' },
  { name: 'Voided', value: 'VOIDED', description: 'Transaction was voided' },
];

export const TRANSACTION_RESULT = {
  APPROVED: 'APPROVED',
  CARD_PAUSED: 'CARD_PAUSED',
  CARD_CLOSED: 'CARD_CLOSED',
  GLOBAL_TRANSACTION_LIMIT: 'GLOBAL_TRANSACTION_LIMIT',
  GLOBAL_WEEKLY_LIMIT: 'GLOBAL_WEEKLY_LIMIT',
  GLOBAL_MONTHLY_LIMIT: 'GLOBAL_MONTHLY_LIMIT',
  USER_TRANSACTION_LIMIT: 'USER_TRANSACTION_LIMIT',
  UNAUTHORIZED_MERCHANT: 'UNAUTHORIZED_MERCHANT',
  SINGLE_USE_RECHARGED: 'SINGLE_USE_RECHARGED',
  BANK_CONNECTION_ERROR: 'BANK_CONNECTION_ERROR',
  BANK_NOT_VERIFIED: 'BANK_NOT_VERIFIED',
  DECLINED_BY_BANK: 'DECLINED_BY_BANK',
  INACTIVE_ACCOUNT: 'INACTIVE_ACCOUNT',
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  MERCHANT_BLACKLIST: 'MERCHANT_BLACKLIST',
  PROGRAM_CARD_SPEND_LIMIT_EXCEEDED: 'PROGRAM_CARD_SPEND_LIMIT_EXCEEDED',
  PROGRAM_SUSPENDED: 'PROGRAM_SUSPENDED',
  PROGRAM_USAGE_RESTRICTION: 'PROGRAM_USAGE_RESTRICTION',
} as const;

export type TransactionResult = (typeof TRANSACTION_RESULT)[keyof typeof TRANSACTION_RESULT];

export const AUTH_DECISION = {
  APPROVE: 'APPROVE',
  DECLINE: 'DECLINE',
} as const;

export type AuthDecision = (typeof AUTH_DECISION)[keyof typeof AUTH_DECISION];

export const PAYMENT_STATUS = {
  DECLINED: 'DECLINED',
  PENDING: 'PENDING',
  RETURNED: 'RETURNED',
  SETTLED: 'SETTLED',
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];

export const PAYMENT_STATUS_OPTIONS = [
  { name: 'Declined', value: 'DECLINED', description: 'Payment was declined' },
  { name: 'Pending', value: 'PENDING', description: 'Payment is pending' },
  { name: 'Returned', value: 'RETURNED', description: 'Payment was returned' },
  { name: 'Settled', value: 'SETTLED', description: 'Payment has settled' },
];

export const PAYMENT_METHOD = {
  ACH_NEXT_DAY: 'ACH_NEXT_DAY',
  ACH_SAME_DAY: 'ACH_SAME_DAY',
} as const;

export type PaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD];

export const PAYMENT_METHOD_OPTIONS = [
  { name: 'ACH Next Day', value: 'ACH_NEXT_DAY', description: 'Next-day ACH transfer' },
  { name: 'ACH Same Day', value: 'ACH_SAME_DAY', description: 'Same-day ACH transfer' },
];

export const TRANSFER_TYPE = {
  EXTERNAL_ACH: 'EXTERNAL_ACH',
  INTERNAL_ACH: 'INTERNAL_ACH',
} as const;

export type TransferType = (typeof TRANSFER_TYPE)[keyof typeof TRANSFER_TYPE];
