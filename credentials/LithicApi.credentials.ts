/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

/**
 * Lithic API Credentials
 *
 * Provides authentication for the Lithic card issuing platform API.
 * Supports production, sandbox, and custom endpoints.
 */
export class LithicApi implements ICredentialType {
  name = 'lithicApi';
  displayName = 'Lithic API';
  documentationUrl = 'https://docs.lithic.com/docs/authentication';
  properties: INodeProperties[] = [
    {
      displayName: 'Environment',
      name: 'environment',
      type: 'options',
      options: [
        {
          name: 'Production',
          value: 'production',
        },
        {
          name: 'Sandbox',
          value: 'sandbox',
        },
        {
          name: 'Custom',
          value: 'custom',
        },
      ],
      default: 'sandbox',
      description: 'The Lithic API environment to use',
    },
    {
      displayName: 'Custom Endpoint',
      name: 'customEndpoint',
      type: 'string',
      default: '',
      placeholder: 'https://custom-api.lithic.com',
      description: 'Custom API endpoint URL (only used when Environment is set to Custom)',
      displayOptions: {
        show: {
          environment: ['custom'],
        },
      },
    },
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: {
        password: true,
      },
      default: '',
      required: true,
      description: 'Your Lithic API key. Find this in your Lithic dashboard under API Keys.',
    },
    {
      displayName: 'Webhook Secret',
      name: 'webhookSecret',
      type: 'string',
      typeOptions: {
        password: true,
      },
      default: '',
      description:
        'Webhook secret for verifying webhook signatures. Optional, but recommended for webhook integrations.',
    },
    {
      displayName: 'Account Token',
      name: 'accountToken',
      type: 'string',
      default: '',
      description:
        'Optional account token for multi-tenant setups. Leave empty for single-account usage.',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '={{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL:
        '={{$credentials.environment === "production" ? "https://api.lithic.com/v1" : $credentials.environment === "sandbox" ? "https://sandbox.lithic.com/v1" : $credentials.customEndpoint}}',
      url: '/cards',
      method: 'GET',
      qs: {
        page_size: 1,
      },
    },
  };
}
