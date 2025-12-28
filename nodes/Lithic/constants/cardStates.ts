/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

/**
 * Card States
 *
 * Defines the various states a Lithic card can be in.
 */

export const CARD_STATES = {
  OPEN: 'OPEN',
  PAUSED: 'PAUSED',
  CLOSED: 'CLOSED',
  PENDING_ACTIVATION: 'PENDING_ACTIVATION',
  PENDING_FULFILLMENT: 'PENDING_FULFILLMENT',
} as const;

export type CardState = (typeof CARD_STATES)[keyof typeof CARD_STATES];

export const CARD_STATE_OPTIONS = [
  { name: 'Open', value: 'OPEN', description: 'Card is active and can be used for transactions' },
  {
    name: 'Paused',
    value: 'PAUSED',
    description: 'Card is temporarily suspended but can be reactivated',
  },
  { name: 'Closed', value: 'CLOSED', description: 'Card is permanently closed' },
  {
    name: 'Pending Activation',
    value: 'PENDING_ACTIVATION',
    description: 'Card is awaiting activation',
  },
  {
    name: 'Pending Fulfillment',
    value: 'PENDING_FULFILLMENT',
    description: 'Physical card is being manufactured and shipped',
  },
];

export const CARD_TYPES = {
  VIRTUAL: 'VIRTUAL',
  PHYSICAL: 'PHYSICAL',
  MERCHANT_LOCKED: 'MERCHANT_LOCKED',
  SINGLE_USE: 'SINGLE_USE',
} as const;

export type CardType = (typeof CARD_TYPES)[keyof typeof CARD_TYPES];

export const CARD_TYPE_OPTIONS = [
  { name: 'Virtual', value: 'VIRTUAL', description: 'Digital card for online transactions' },
  { name: 'Physical', value: 'PHYSICAL', description: 'Physical plastic card' },
  {
    name: 'Merchant Locked',
    value: 'MERCHANT_LOCKED',
    description: 'Card locked to specific merchant',
  },
  { name: 'Single Use', value: 'SINGLE_USE', description: 'Card for a single transaction' },
];

export const CARD_SPEND_LIMIT_DURATION = {
  ANNUALLY: 'ANNUALLY',
  FOREVER: 'FOREVER',
  MONTHLY: 'MONTHLY',
  TRANSACTION: 'TRANSACTION',
} as const;

export type SpendLimitDuration =
  (typeof CARD_SPEND_LIMIT_DURATION)[keyof typeof CARD_SPEND_LIMIT_DURATION];

export const SPEND_LIMIT_DURATION_OPTIONS = [
  { name: 'Annually', value: 'ANNUALLY', description: 'Limit resets annually' },
  { name: 'Forever', value: 'FOREVER', description: 'Lifetime limit' },
  { name: 'Monthly', value: 'MONTHLY', description: 'Limit resets monthly' },
  { name: 'Transaction', value: 'TRANSACTION', description: 'Per-transaction limit' },
];

export const DIGITAL_WALLET_TYPES = {
  APPLE_PAY: 'APPLE_PAY',
  GOOGLE_PAY: 'GOOGLE_PAY',
  SAMSUNG_PAY: 'SAMSUNG_PAY',
} as const;

export type DigitalWalletType = (typeof DIGITAL_WALLET_TYPES)[keyof typeof DIGITAL_WALLET_TYPES];

export const DIGITAL_WALLET_OPTIONS = [
  { name: 'Apple Pay', value: 'APPLE_PAY', description: 'Apple Pay digital wallet' },
  { name: 'Google Pay', value: 'GOOGLE_PAY', description: 'Google Pay digital wallet' },
  { name: 'Samsung Pay', value: 'SAMSUNG_PAY', description: 'Samsung Pay digital wallet' },
];

export const TOKEN_STATES = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  PAUSED: 'PAUSED',
  PENDING_ACTIVATION: 'PENDING_ACTIVATION',
  PENDING_2FA: 'PENDING_2FA',
  SUSPENDED: 'SUSPENDED',
} as const;

export type TokenState = (typeof TOKEN_STATES)[keyof typeof TOKEN_STATES];

export const TOKEN_STATE_OPTIONS = [
  { name: 'Active', value: 'ACTIVE', description: 'Token is active and usable' },
  { name: 'Inactive', value: 'INACTIVE', description: 'Token is inactive' },
  { name: 'Paused', value: 'PAUSED', description: 'Token is temporarily paused' },
  {
    name: 'Pending Activation',
    value: 'PENDING_ACTIVATION',
    description: 'Token awaiting activation',
  },
  { name: 'Pending 2FA', value: 'PENDING_2FA', description: 'Token awaiting 2FA verification' },
  { name: 'Suspended', value: 'SUSPENDED', description: 'Token is suspended' },
];
