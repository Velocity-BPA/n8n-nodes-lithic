/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { ICredentialType, INodeProperties } from 'n8n-workflow';

/**
 * Lithic Webhook Credentials
 *
 * Provides authentication for Lithic webhooks.
 * Used to verify incoming webhook signatures.
 */
export class LithicWebhook implements ICredentialType {
  name = 'lithicWebhook';
  displayName = 'Lithic Webhook';
  documentationUrl = 'https://docs.lithic.com/docs/webhooks';
  properties: INodeProperties[] = [
    {
      displayName: 'Webhook Secret',
      name: 'webhookSecret',
      type: 'string',
      typeOptions: {
        password: true,
      },
      default: '',
      required: true,
      description:
        'The webhook secret provided by Lithic for verifying webhook signatures. Find this in your Lithic dashboard under Webhooks.',
    },
    {
      displayName: 'Webhook URL',
      name: 'webhookUrl',
      type: 'string',
      default: '',
      placeholder: 'https://your-n8n-instance.com/webhook/lithic',
      description:
        'The URL where Lithic should send webhook events. This should match your n8n webhook endpoint.',
    },
  ];
}
