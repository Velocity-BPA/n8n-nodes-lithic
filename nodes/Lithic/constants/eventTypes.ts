/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

/**
 * Event Types
 *
 * Defines all Lithic webhook event types for the trigger node.
 */

export const EVENT_TYPES = {
  // Card Events
  CARD_CREATED: 'card.created',
  CARD_RENEWED: 'card.renewed',
  CARD_REISSUED: 'card.reissued',
  CARD_SHIPPED: 'card.shipped',
  CARD_CONVERTED: 'card.converted',

  // Account Events
  ACCOUNT_HOLDER_CREATED: 'account_holder.created',
  ACCOUNT_HOLDER_UPDATED: 'account_holder.updated',
  ACCOUNT_HOLDER_VERIFICATION: 'account_holder.verification',

  // Transaction Events
  AUTHORIZATION_CREATED: 'authorization.created',
  AUTHORIZATION_UPDATED: 'authorization.updated',
  AUTHORIZATION_ADVICE_CREATED: 'authorization_advice.created',
  AUTHORIZATION_ADVICE_UPDATED: 'authorization_advice.updated',
  CLEARING_CREATED: 'clearing.created',
  CLEARING_UPDATED: 'clearing.updated',
  RETURN_CREATED: 'return.created',
  RETURN_UPDATED: 'return.updated',
  VOID_CREATED: 'void.created',
  VOID_UPDATED: 'void.updated',
  BALANCE_INQUIRY_CREATED: 'balance_inquiry.created',
  FINANCIAL_AUTHORIZATION_CREATED: 'financial_authorization.created',
  FINANCIAL_AUTHORIZATION_UPDATED: 'financial_authorization.updated',

  // Payment Events
  PAYMENT_CREATED: 'payment.created',
  PAYMENT_UPDATED: 'payment.updated',
  PAYMENT_RELEASED: 'payment.released',
  PAYMENT_RETURNED: 'payment.returned',

  // Transfer Events
  TRANSFER_CREATED: 'transfer.created',
  TRANSFER_UPDATED: 'transfer.updated',

  // Digital Wallet / Token Events
  TOKENIZATION_RESULT: 'tokenization.result',
  TOKENIZATION_APPROVAL_REQUEST: 'tokenization.approval_request',
  TOKEN_ACTIVATED: 'token.activated',
  TOKEN_DEACTIVATED: 'token.deactivated',
  TOKEN_PAUSED: 'token.paused',
  TOKEN_RESUMED: 'token.resumed',
  TOKEN_STATE_UPDATED: 'token.state_updated',

  // 3D Secure Events
  THREE_DS_AUTHENTICATION_CREATED: 'three_ds_authentication.created',
  THREE_DS_CHALLENGE_CREATED: 'three_ds_challenge.created',
  THREE_DS_DECISIONING_RESULT: 'three_ds_decisioning.result',

  // Dispute Events
  DISPUTE_CREATED: 'dispute.created',
  DISPUTE_UPDATED: 'dispute.updated',
  DISPUTE_EVIDENCE_REQUIRED: 'dispute.evidence_required',

  // Settlement Events
  SETTLEMENT_REPORT_CREATED: 'settlement_report.created',

  // Book Transfer Events
  BOOK_TRANSFER_CREATED: 'book_transfer.created',
  BOOK_TRANSFER_UPDATED: 'book_transfer.updated',

  // External Bank Account Events
  EXTERNAL_BANK_ACCOUNT_CREATED: 'external_bank_account.created',
  EXTERNAL_BANK_ACCOUNT_UPDATED: 'external_bank_account.updated',

  // Financial Account Events
  FINANCIAL_ACCOUNT_CREATED: 'financial_account.created',

  // Statement Events
  STATEMENT_CREATED: 'statements.created',
} as const;

export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES];

/**
 * Event categories for grouping in the trigger node UI
 */
export const EVENT_CATEGORIES = {
  CARD: [
    EVENT_TYPES.CARD_CREATED,
    EVENT_TYPES.CARD_RENEWED,
    EVENT_TYPES.CARD_REISSUED,
    EVENT_TYPES.CARD_SHIPPED,
    EVENT_TYPES.CARD_CONVERTED,
  ],
  ACCOUNT: [
    EVENT_TYPES.ACCOUNT_HOLDER_CREATED,
    EVENT_TYPES.ACCOUNT_HOLDER_UPDATED,
    EVENT_TYPES.ACCOUNT_HOLDER_VERIFICATION,
  ],
  TRANSACTION: [
    EVENT_TYPES.AUTHORIZATION_CREATED,
    EVENT_TYPES.AUTHORIZATION_UPDATED,
    EVENT_TYPES.AUTHORIZATION_ADVICE_CREATED,
    EVENT_TYPES.AUTHORIZATION_ADVICE_UPDATED,
    EVENT_TYPES.CLEARING_CREATED,
    EVENT_TYPES.CLEARING_UPDATED,
    EVENT_TYPES.RETURN_CREATED,
    EVENT_TYPES.RETURN_UPDATED,
    EVENT_TYPES.VOID_CREATED,
    EVENT_TYPES.VOID_UPDATED,
    EVENT_TYPES.BALANCE_INQUIRY_CREATED,
    EVENT_TYPES.FINANCIAL_AUTHORIZATION_CREATED,
    EVENT_TYPES.FINANCIAL_AUTHORIZATION_UPDATED,
  ],
  PAYMENT: [
    EVENT_TYPES.PAYMENT_CREATED,
    EVENT_TYPES.PAYMENT_UPDATED,
    EVENT_TYPES.PAYMENT_RELEASED,
    EVENT_TYPES.PAYMENT_RETURNED,
  ],
  TRANSFER: [EVENT_TYPES.TRANSFER_CREATED, EVENT_TYPES.TRANSFER_UPDATED],
  DIGITAL_WALLET: [
    EVENT_TYPES.TOKENIZATION_RESULT,
    EVENT_TYPES.TOKENIZATION_APPROVAL_REQUEST,
    EVENT_TYPES.TOKEN_ACTIVATED,
    EVENT_TYPES.TOKEN_DEACTIVATED,
    EVENT_TYPES.TOKEN_PAUSED,
    EVENT_TYPES.TOKEN_RESUMED,
    EVENT_TYPES.TOKEN_STATE_UPDATED,
  ],
  THREE_DS: [
    EVENT_TYPES.THREE_DS_AUTHENTICATION_CREATED,
    EVENT_TYPES.THREE_DS_CHALLENGE_CREATED,
    EVENT_TYPES.THREE_DS_DECISIONING_RESULT,
  ],
  DISPUTE: [
    EVENT_TYPES.DISPUTE_CREATED,
    EVENT_TYPES.DISPUTE_UPDATED,
    EVENT_TYPES.DISPUTE_EVIDENCE_REQUIRED,
  ],
  SETTLEMENT: [EVENT_TYPES.SETTLEMENT_REPORT_CREATED],
  BOOK_TRANSFER: [EVENT_TYPES.BOOK_TRANSFER_CREATED, EVENT_TYPES.BOOK_TRANSFER_UPDATED],
  EXTERNAL_BANK: [
    EVENT_TYPES.EXTERNAL_BANK_ACCOUNT_CREATED,
    EVENT_TYPES.EXTERNAL_BANK_ACCOUNT_UPDATED,
  ],
  FINANCIAL_ACCOUNT: [EVENT_TYPES.FINANCIAL_ACCOUNT_CREATED],
  STATEMENT: [EVENT_TYPES.STATEMENT_CREATED],
} as const;

export const EVENT_TYPE_OPTIONS = [
  // Card Events
  { name: 'Card Created', value: 'card.created' },
  { name: 'Card Renewed', value: 'card.renewed' },
  { name: 'Card Reissued', value: 'card.reissued' },
  { name: 'Card Shipped', value: 'card.shipped' },
  { name: 'Card Converted', value: 'card.converted' },

  // Account Events
  { name: 'Account Holder Created', value: 'account_holder.created' },
  { name: 'Account Holder Updated', value: 'account_holder.updated' },
  { name: 'Account Holder Verification', value: 'account_holder.verification' },

  // Transaction Events
  { name: 'Authorization Created', value: 'authorization.created' },
  { name: 'Authorization Updated', value: 'authorization.updated' },
  { name: 'Authorization Advice Created', value: 'authorization_advice.created' },
  { name: 'Authorization Advice Updated', value: 'authorization_advice.updated' },
  { name: 'Clearing Created', value: 'clearing.created' },
  { name: 'Clearing Updated', value: 'clearing.updated' },
  { name: 'Return Created', value: 'return.created' },
  { name: 'Return Updated', value: 'return.updated' },
  { name: 'Void Created', value: 'void.created' },
  { name: 'Void Updated', value: 'void.updated' },
  { name: 'Balance Inquiry Created', value: 'balance_inquiry.created' },
  { name: 'Financial Authorization Created', value: 'financial_authorization.created' },
  { name: 'Financial Authorization Updated', value: 'financial_authorization.updated' },

  // Payment Events
  { name: 'Payment Created', value: 'payment.created' },
  { name: 'Payment Updated', value: 'payment.updated' },
  { name: 'Payment Released', value: 'payment.released' },
  { name: 'Payment Returned', value: 'payment.returned' },

  // Transfer Events
  { name: 'Transfer Created', value: 'transfer.created' },
  { name: 'Transfer Updated', value: 'transfer.updated' },

  // Digital Wallet Events
  { name: 'Tokenization Result', value: 'tokenization.result' },
  { name: 'Tokenization Approval Request', value: 'tokenization.approval_request' },
  { name: 'Token Activated', value: 'token.activated' },
  { name: 'Token Deactivated', value: 'token.deactivated' },
  { name: 'Token Paused', value: 'token.paused' },
  { name: 'Token Resumed', value: 'token.resumed' },
  { name: 'Token State Updated', value: 'token.state_updated' },

  // 3DS Events
  { name: '3DS Authentication Created', value: 'three_ds_authentication.created' },
  { name: '3DS Challenge Created', value: 'three_ds_challenge.created' },
  { name: '3DS Decisioning Result', value: 'three_ds_decisioning.result' },

  // Dispute Events
  { name: 'Dispute Created', value: 'dispute.created' },
  { name: 'Dispute Updated', value: 'dispute.updated' },
  { name: 'Dispute Evidence Required', value: 'dispute.evidence_required' },

  // Settlement Events
  { name: 'Settlement Report Created', value: 'settlement_report.created' },

  // Book Transfer Events
  { name: 'Book Transfer Created', value: 'book_transfer.created' },
  { name: 'Book Transfer Updated', value: 'book_transfer.updated' },

  // External Bank Events
  { name: 'External Bank Account Created', value: 'external_bank_account.created' },
  { name: 'External Bank Account Updated', value: 'external_bank_account.updated' },

  // Financial Account Events
  { name: 'Financial Account Created', value: 'financial_account.created' },

  // Statement Events
  { name: 'Statement Created', value: 'statements.created' },
];

export const KYC_STATUS = {
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  PENDING_DOCUMENT: 'PENDING_DOCUMENT',
  PENDING_RESUBMIT: 'PENDING_RESUBMIT',
  PENDING_REVIEW: 'PENDING_REVIEW',
} as const;

export type KYCStatus = (typeof KYC_STATUS)[keyof typeof KYC_STATUS];

export const KYC_STATUS_OPTIONS = [
  { name: 'Accepted', value: 'ACCEPTED', description: 'KYC verification accepted' },
  { name: 'Rejected', value: 'REJECTED', description: 'KYC verification rejected' },
  {
    name: 'Pending Document',
    value: 'PENDING_DOCUMENT',
    description: 'Awaiting document upload',
  },
  {
    name: 'Pending Resubmit',
    value: 'PENDING_RESUBMIT',
    description: 'Awaiting resubmission',
  },
  {
    name: 'Pending Review',
    value: 'PENDING_REVIEW',
    description: 'Under manual review',
  },
];

export const DISPUTE_STATUS = {
  ARBITRATION: 'ARBITRATION',
  CASE_CLOSED: 'CASE_CLOSED',
  CASE_WON: 'CASE_WON',
  NEW: 'NEW',
  PENDING_CUSTOMER: 'PENDING_CUSTOMER',
  PREARBITRATION: 'PREARBITRATION',
  REPRESENTMENT: 'REPRESENTMENT',
  SUBMITTED: 'SUBMITTED',
} as const;

export type DisputeStatus = (typeof DISPUTE_STATUS)[keyof typeof DISPUTE_STATUS];

export const DISPUTE_STATUS_OPTIONS = [
  { name: 'Arbitration', value: 'ARBITRATION' },
  { name: 'Case Closed', value: 'CASE_CLOSED' },
  { name: 'Case Won', value: 'CASE_WON' },
  { name: 'New', value: 'NEW' },
  { name: 'Pending Customer', value: 'PENDING_CUSTOMER' },
  { name: 'Pre-Arbitration', value: 'PREARBITRATION' },
  { name: 'Representment', value: 'REPRESENTMENT' },
  { name: 'Submitted', value: 'SUBMITTED' },
];

export const DISPUTE_REASON = {
  ATM_CASH_MISDISPENSE: 'ATM_CASH_MISDISPENSE',
  CANCELLED: 'CANCELLED',
  DUPLICATED: 'DUPLICATED',
  FRAUD_CARD_NOT_PRESENT: 'FRAUD_CARD_NOT_PRESENT',
  FRAUD_CARD_PRESENT: 'FRAUD_CARD_PRESENT',
  FRAUD_OTHER: 'FRAUD_OTHER',
  GOODS_SERVICES_NOT_AS_DESCRIBED: 'GOODS_SERVICES_NOT_AS_DESCRIBED',
  GOODS_SERVICES_NOT_RECEIVED: 'GOODS_SERVICES_NOT_RECEIVED',
  INCORRECT_AMOUNT: 'INCORRECT_AMOUNT',
  MISSING_AUTH: 'MISSING_AUTH',
  OTHER: 'OTHER',
  PROCESSING_ERROR: 'PROCESSING_ERROR',
  RECURRING_TRANSACTION_NOT_CANCELLED: 'RECURRING_TRANSACTION_NOT_CANCELLED',
  REFUND_NOT_PROCESSED: 'REFUND_NOT_PROCESSED',
} as const;

export type DisputeReason = (typeof DISPUTE_REASON)[keyof typeof DISPUTE_REASON];

// Array of all event type values for use in dropdown options
export const LITHIC_EVENT_TYPES = Object.values(EVENT_TYPES);
