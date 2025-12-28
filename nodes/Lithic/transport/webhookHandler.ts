/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { createHmac, timingSafeEqual } from 'crypto';
import { IDataObject } from 'n8n-workflow';

/**
 * Webhook Handler
 *
 * Utilities for verifying and processing Lithic webhook events.
 */

export interface WebhookPayload {
  event_type: string;
  payload: IDataObject;
  created: string;
}

/**
 * Verify Lithic webhook signature
 *
 * Lithic uses HMAC-SHA256 for webhook signatures.
 * The signature is sent in the 'webhook-signature' header.
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string,
  webhookId?: string,
  webhookTimestamp?: string,
): boolean {
  try {
    // Lithic signature format: v1,timestamp=...,signature=... or t=timestamp,v1=signature
    let timestamp: string;
    let receivedSignature: string;
    
    if (signature.includes('v1,')) {
      // New format: v1,timestamp=...,signature=...
      const parts = signature.split(',');
      const timestampPart = parts.find((p) => p.startsWith('timestamp='));
      const signaturePart = parts.find((p) => p.startsWith('signature='));
      
      if (!timestampPart || !signaturePart) {
        // Fallback to using header values
        timestamp = webhookTimestamp || '';
        receivedSignature = signature;
      } else {
        timestamp = timestampPart.substring(10);
        receivedSignature = signaturePart.substring(10);
      }
    } else if (signature.includes('t=')) {
      // Legacy format: t=timestamp,v1=signature
      const parts = signature.split(',');
      const timestampPart = parts.find((p) => p.startsWith('t='));
      const signaturePart = parts.find((p) => p.startsWith('v1='));

      if (!timestampPart || !signaturePart) {
        return false;
      }

      timestamp = timestampPart.substring(2);
      receivedSignature = signaturePart.substring(3);
    } else {
      // Use provided header values
      timestamp = webhookTimestamp || '';
      receivedSignature = signature;
    }

    // Check timestamp is within 5 minutes (if timestamp available)
    if (timestamp) {
      const timestampInt = parseInt(timestamp, 10);
      const now = Math.floor(Date.now() / 1000);
      if (Math.abs(now - timestampInt) > 300) {
        return false;
      }
    }

    // Calculate expected signature
    const signedPayload = webhookId && timestamp 
      ? `${webhookId}.${timestamp}.${payload}`
      : timestamp 
        ? `${timestamp}.${payload}`
        : payload;
        
    const expectedSignature = createHmac('sha256', secret).update(signedPayload).digest('hex');

    // Use timing-safe comparison
    const expectedBuffer = Buffer.from(expectedSignature);
    const receivedBuffer = Buffer.from(receivedSignature);

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return timingSafeEqual(expectedBuffer, receivedBuffer);
  } catch {
    return false;
  }
}

/**
 * Parse webhook event payload
 */
export function parseWebhookPayload(body: string | IDataObject): WebhookPayload {
  const payload = typeof body === 'string' ? JSON.parse(body) : body;

  return {
    event_type: payload.event_type as string,
    payload: payload.payload as IDataObject,
    created: payload.created as string,
  };
}

/**
 * Extract event category from event type
 */
export function getEventCategory(eventType: string): string {
  const parts = eventType.split('.');
  return parts[0] || 'unknown';
}

/**
 * Check if event type matches a pattern
 */
export function matchesEventType(eventType: string, patterns: string[]): boolean {
  for (const pattern of patterns) {
    if (pattern === '*') {
      return true;
    }
    if (pattern.endsWith('.*')) {
      const prefix = pattern.slice(0, -2);
      if (eventType.startsWith(prefix)) {
        return true;
      }
    }
    if (pattern === eventType) {
      return true;
    }
  }
  return false;
}

/**
 * Format webhook event for n8n output
 */
export function formatWebhookEvent(payload: WebhookPayload): IDataObject {
  return {
    eventType: payload.event_type,
    eventCategory: getEventCategory(payload.event_type),
    timestamp: payload.created,
    data: payload.payload,
  };
}

/**
 * Get human-readable event description
 */
export function getEventDescription(eventType: string): string {
  const descriptions: Record<string, string> = {
    'card.created': 'A new card was created',
    'card.shipped': 'A physical card was shipped',
    'card.renewed': 'A card was renewed',
    'card.reissued': 'A card was reissued',
    'card.converted': 'A card was converted',
    'account_holder.created': 'A new account holder was created',
    'account_holder.updated': 'An account holder was updated',
    'account_holder.verification': 'Account holder verification status changed',
    'authorization.created': 'A new authorization was created',
    'authorization.updated': 'An authorization was updated',
    'clearing.created': 'A transaction was cleared',
    'clearing.updated': 'A cleared transaction was updated',
    'return.created': 'A return was created',
    'return.updated': 'A return was updated',
    'void.created': 'A transaction was voided',
    'void.updated': 'A voided transaction was updated',
    'payment.created': 'A new payment was created',
    'payment.updated': 'A payment was updated',
    'payment.released': 'A payment was released',
    'payment.returned': 'A payment was returned',
    'transfer.created': 'A new transfer was created',
    'transfer.updated': 'A transfer was updated',
    'tokenization.result': 'Tokenization result received',
    'token.activated': 'A digital wallet token was activated',
    'token.deactivated': 'A digital wallet token was deactivated',
    'token.paused': 'A digital wallet token was paused',
    'token.resumed': 'A digital wallet token was resumed',
    'three_ds_authentication.created': 'A 3DS authentication was created',
    'three_ds_challenge.created': 'A 3DS challenge was created',
    'dispute.created': 'A new dispute was created',
    'dispute.updated': 'A dispute was updated',
    'dispute.evidence_required': 'Evidence is required for a dispute',
    'settlement_report.created': 'A settlement report was created',
  };

  return descriptions[eventType] || `Event: ${eventType}`;
}
