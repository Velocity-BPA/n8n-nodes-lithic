/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IDataObject } from 'n8n-workflow';
import { CARD_STATES, CARD_TYPES, CardState, CardType } from '../constants/cardStates';

/**
 * Card Utilities
 *
 * Utilities for card-related operations.
 */

/**
 * Validate card token format
 */
export function isValidCardToken(token: string): boolean {
  return /^[a-f0-9-]{36}$/.test(token);
}

/**
 * Mask PAN (Primary Account Number)
 * Shows first 6 and last 4 digits
 */
export function maskPan(pan: string): string {
  if (pan.length < 13) {
    return '****';
  }
  return pan.substring(0, 6) + '******' + pan.substring(pan.length - 4);
}

/**
 * Validate PAN format using Luhn algorithm
 */
export function validatePan(pan: string): boolean {
  // Remove spaces and dashes
  const cleaned = pan.replace(/[\s-]/g, '');

  // Check if all digits
  if (!/^\d{13,19}$/.test(cleaned)) {
    return false;
  }

  // Luhn algorithm
  let sum = 0;
  let isEven = false;

  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned.charAt(i), 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Get card type from PAN (first 6 digits)
 */
export function getCardNetwork(pan: string): string {
  const firstDigit = pan.charAt(0);
  const firstTwo = pan.substring(0, 2);
  const firstFour = pan.substring(0, 4);
  const firstSix = pan.substring(0, 6);

  // Visa
  if (firstDigit === '4') {
    return 'Visa';
  }

  // Mastercard
  const firstTwoNum = parseInt(firstTwo, 10);
  if (firstTwoNum >= 51 && firstTwoNum <= 55) {
    return 'Mastercard';
  }
  const firstFourNum = parseInt(firstFour, 10);
  if (firstFourNum >= 2221 && firstFourNum <= 2720) {
    return 'Mastercard';
  }

  // American Express
  if (firstTwo === '34' || firstTwo === '37') {
    return 'American Express';
  }

  // Discover
  if (
    firstFour === '6011' ||
    firstTwo === '65' ||
    (parseInt(firstSix, 10) >= 622126 && parseInt(firstSix, 10) <= 622925)
  ) {
    return 'Discover';
  }

  return 'Unknown';
}

/**
 * Check if card state is active
 */
export function isCardActive(state: CardState): boolean {
  return state === CARD_STATES.OPEN;
}

/**
 * Check if card is usable for transactions
 */
export function isCardUsable(state: CardState): boolean {
  return state === CARD_STATES.OPEN;
}

/**
 * Check if card can be reactivated
 */
export function canReactivate(state: CardState): boolean {
  return state === CARD_STATES.PAUSED;
}

/**
 * Check if card is physical
 */
export function isPhysicalCard(type: CardType): boolean {
  return type === CARD_TYPES.PHYSICAL;
}

/**
 * Check if card is virtual
 */
export function isVirtualCard(type: CardType): boolean {
  return type === CARD_TYPES.VIRTUAL;
}

/**
 * Format expiration date
 */
export function formatExpirationDate(expMonth: number, expYear: number): string {
  const month = expMonth.toString().padStart(2, '0');
  const year = expYear.toString().slice(-2);
  return `${month}/${year}`;
}

/**
 * Check if card is expired
 */
export function isCardExpired(expMonth: number, expYear: number): boolean {
  const now = new Date();
  const expirationDate = new Date(expYear, expMonth, 0);
  return now > expirationDate;
}

/**
 * Build card creation payload
 */
export function buildCardPayload(params: IDataObject): IDataObject {
  const payload: IDataObject = {};

  // Required fields
  if (params.type) {
    payload.type = params.type;
  }
  if (params.accountToken) {
    payload.account_token = params.accountToken;
  }

  // Optional fields
  if (params.cardProgramToken) {
    payload.card_program_token = params.cardProgramToken;
  }
  if (params.shippingAddress) {
    payload.shipping_address = params.shippingAddress;
  }
  if (params.state) {
    payload.state = params.state;
  }
  if (params.memo) {
    payload.memo = params.memo;
  }
  if (params.spendLimit !== undefined) {
    payload.spend_limit = params.spendLimit;
  }
  if (params.spendLimitDuration) {
    payload.spend_limit_duration = params.spendLimitDuration;
  }
  if (params.pin) {
    payload.pin = params.pin;
  }
  if (params.productId) {
    payload.product_id = params.productId;
  }
  if (params.digitalCardArtToken) {
    payload.digital_card_art_token = params.digitalCardArtToken;
  }

  return payload;
}

/**
 * Build card update payload
 */
export function buildCardUpdatePayload(params: IDataObject): IDataObject {
  const payload: IDataObject = {};

  if (params.state) {
    payload.state = params.state;
  }
  if (params.memo) {
    payload.memo = params.memo;
  }
  if (params.spendLimit !== undefined) {
    payload.spend_limit = params.spendLimit;
  }
  if (params.spendLimitDuration) {
    payload.spend_limit_duration = params.spendLimitDuration;
  }
  if (params.pin) {
    payload.pin = params.pin;
  }
  if (params.digitalCardArtToken) {
    payload.digital_card_art_token = params.digitalCardArtToken;
  }
  if (params.authRuleToken) {
    payload.auth_rule_token = params.authRuleToken;
  }

  return payload;
}
