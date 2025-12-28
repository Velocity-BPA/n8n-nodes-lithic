/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { createHmac, timingSafeEqual, randomBytes } from 'crypto';

/**
 * Signature Utilities
 *
 * Utilities for cryptographic operations including webhook signature verification.
 */

/**
 * Compute HMAC-SHA256 signature
 */
export function computeHmacSha256(data: string, secret: string): string {
  return createHmac('sha256', secret).update(data).digest('hex');
}

/**
 * Verify HMAC-SHA256 signature using timing-safe comparison
 */
export function verifyHmacSha256(data: string, signature: string, secret: string): boolean {
  try {
    const expectedSignature = computeHmacSha256(data, secret);
    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(signature);

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return timingSafeEqual(expectedBuffer, receivedBuffer);
  } catch {
    return false;
  }
}

/**
 * Parse Lithic webhook signature header
 *
 * Format: t=timestamp,v1=signature
 */
export function parseSignatureHeader(
  header: string,
): { timestamp: string; signature: string } | null {
  try {
    const parts = header.split(',');
    let timestamp = '';
    let signature = '';

    for (const part of parts) {
      if (part.startsWith('t=')) {
        timestamp = part.substring(2);
      } else if (part.startsWith('v1=')) {
        signature = part.substring(3);
      }
    }

    if (!timestamp || !signature) {
      return null;
    }

    return { timestamp, signature };
  } catch {
    return null;
  }
}

/**
 * Verify Lithic webhook signature
 */
export function verifyLithicSignature(
  payload: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds = 300,
): boolean {
  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed) {
    return false;
  }

  const { timestamp, signature } = parsed;

  // Check timestamp tolerance
  const timestampInt = parseInt(timestamp, 10);
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestampInt) > toleranceSeconds) {
    return false;
  }

  // Verify signature
  const signedPayload = `${timestamp}.${payload}`;
  return verifyHmacSha256(signedPayload, signature, secret);
}

/**
 * Generate a random secret
 */
export function generateSecret(length = 32): string {
  return randomBytes(length).toString('hex');
}

/**
 * Generate idempotency key
 */
export function generateIdempotencyKey(): string {
  const timestamp = Date.now().toString(36);
  const random = randomBytes(8).toString('hex');
  return `n8n-${timestamp}-${random}`;
}

/**
 * Hash sensitive data for logging (one-way)
 */
export function hashForLogging(data: string): string {
  return createHmac('sha256', 'n8n-lithic-logging')
    .update(data)
    .digest('hex')
    .substring(0, 16);
}

/**
 * Safely compare strings in constant time
 */
export function safeCompare(a: string, b: string): boolean {
  try {
    const aBuffer = Buffer.from(a);
    const bBuffer = Buffer.from(b);

    if (aBuffer.length !== bBuffer.length) {
      return false;
    }

    return timingSafeEqual(aBuffer, bBuffer);
  } catch {
    return false;
  }
}
