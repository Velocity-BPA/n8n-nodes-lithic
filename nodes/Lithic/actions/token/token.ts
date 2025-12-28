/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, INodeExecutionData, IDataObject, INodeProperties } from 'n8n-workflow';
import { lithicApiRequest, lithicApiRequestAllItems, withIdempotency } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';

/**
 * Token Resource
 *
 * Operations for managing digital wallet tokens.
 * Tokens represent cards provisioned to digital wallets like Apple Pay, Google Pay, etc.
 */

export const tokenOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['token'],
      },
    },
    options: [
      { name: 'Get', value: 'get', description: 'Get a token by its unique identifier', action: 'Get a token' },
      { name: 'List', value: 'list', description: 'List all tokens', action: 'List tokens' },
      { name: 'Activate', value: 'activate', description: 'Activate a token', action: 'Activate a token' },
      { name: 'Deactivate', value: 'deactivate', description: 'Deactivate a token', action: 'Deactivate a token' },
      { name: 'Pause', value: 'pause', description: 'Pause a token', action: 'Pause a token' },
      { name: 'Unpause', value: 'unpause', description: 'Unpause a token', action: 'Unpause a token' },
      { name: 'Update Digital Wallet State', value: 'updateState', description: 'Update the digital wallet state of a token', action: 'Update token state' },
      { name: 'Simulate', value: 'simulate', description: 'Simulate token events (sandbox only)', action: 'Simulate token' },
    ],
    default: 'list',
  },
];

export const tokenFields: INodeProperties[] = [
  // Token identifier field (used by most operations)
  {
    displayName: 'Token',
    name: 'tokenId',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['get', 'activate', 'deactivate', 'pause', 'unpause', 'updateState'],
      },
    },
    default: '',
    description: 'Unique identifier for the token',
  },

  // ----------------------------------
  //         token: list
  // ----------------------------------
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['list'],
      },
    },
    description: 'Whether to return all results or only up to a given limit',
  },
  {
    displayName: 'Limit',
    name: 'limit',
    type: 'number',
    default: 50,
    typeOptions: {
      minValue: 1,
      maxValue: 1000,
    },
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['list'],
        returnAll: [false],
      },
    },
    description: 'Max number of results to return',
  },
  {
    displayName: 'Filters',
    name: 'filters',
    type: 'collection',
    placeholder: 'Add Filter',
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['list'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Account Token',
        name: 'accountToken',
        type: 'string',
        default: '',
        description: 'Filter by account token',
      },
      {
        displayName: 'Card Token',
        name: 'cardToken',
        type: 'string',
        default: '',
        description: 'Filter by card token',
      },
      {
        displayName: 'Begin Date',
        name: 'begin',
        type: 'dateTime',
        default: '',
        description: 'Filter tokens created on or after this date',
      },
      {
        displayName: 'End Date',
        name: 'end',
        type: 'dateTime',
        default: '',
        description: 'Filter tokens created before this date',
      },
      {
        displayName: 'Token Status',
        name: 'status',
        type: 'options',
        options: [
          { name: 'Active', value: 'ACTIVE' },
          { name: 'Inactive', value: 'INACTIVE' },
          { name: 'Paused', value: 'PAUSED' },
          { name: 'Pending Activation', value: 'PENDING_ACTIVATION' },
          { name: 'Pending 2FA', value: 'PENDING_2FA' },
          { name: 'Suspended', value: 'SUSPENDED' },
          { name: 'Deactivated', value: 'DEACTIVATED' },
        ],
        default: '',
        description: 'Filter by token status',
      },
      {
        displayName: 'Digital Wallet',
        name: 'digitalWallet',
        type: 'options',
        options: [
          { name: 'Apple Pay', value: 'APPLE_PAY' },
          { name: 'Google Pay', value: 'GOOGLE_PAY' },
          { name: 'Samsung Pay', value: 'SAMSUNG_PAY' },
        ],
        default: '',
        description: 'Filter by digital wallet type',
      },
    ],
  },

  // ----------------------------------
  //         token: updateState
  // ----------------------------------
  {
    displayName: 'New State',
    name: 'newState',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['updateState'],
      },
    },
    options: [
      { name: 'Active', value: 'ACTIVE' },
      { name: 'Suspended', value: 'SUSPENDED' },
    ],
    default: 'ACTIVE',
    description: 'New state for the token in the digital wallet',
  },

  // ----------------------------------
  //         token: simulate
  // ----------------------------------
  {
    displayName: 'Card Token',
    name: 'cardToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['simulate'],
      },
    },
    default: '',
    description: 'Card token to simulate tokenization for',
  },
  {
    displayName: 'Digital Wallet',
    name: 'digitalWallet',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['simulate'],
      },
    },
    options: [
      { name: 'Apple Pay', value: 'APPLE_PAY' },
      { name: 'Google Pay', value: 'GOOGLE_PAY' },
      { name: 'Samsung Pay', value: 'SAMSUNG_PAY' },
    ],
    default: 'APPLE_PAY',
    description: 'Digital wallet type to simulate',
  },
  {
    displayName: 'Tokenization Result',
    name: 'tokenizationResult',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['token'],
        operation: ['simulate'],
      },
    },
    options: [
      { name: 'Approved', value: 'APPROVED' },
      { name: 'Declined', value: 'DECLINED' },
    ],
    default: 'APPROVED',
    description: 'Result of the simulated tokenization attempt',
  },
];

/**
 * Execute token operations
 */
export async function executeToken(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'get': {
      const tokenId = this.getNodeParameter('tokenId', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.TOKEN,
        pathParams: { token: tokenId },
      });
      break;
    }

    case 'list': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.accountToken) qs.account_token = filters.accountToken;
      if (filters.cardToken) qs.card_token = filters.cardToken;
      if (filters.begin) qs.begin = filters.begin;
      if (filters.end) qs.end = filters.end;
      if (filters.status) qs.status = filters.status;
      if (filters.digitalWallet) qs.digital_wallet = filters.digitalWallet;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.TOKENS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.TOKENS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'activate': {
      const tokenId = this.getNodeParameter('tokenId', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.TOKEN_ACTIVATE,
        pathParams: { token: tokenId },
        headers: withIdempotency(),
      });
      break;
    }

    case 'deactivate': {
      const tokenId = this.getNodeParameter('tokenId', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.TOKEN_DEACTIVATE,
        pathParams: { token: tokenId },
        headers: withIdempotency(),
      });
      break;
    }

    case 'pause': {
      const tokenId = this.getNodeParameter('tokenId', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.TOKEN_PAUSE,
        pathParams: { token: tokenId },
        headers: withIdempotency(),
      });
      break;
    }

    case 'unpause': {
      const tokenId = this.getNodeParameter('tokenId', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.TOKEN_UNPAUSE,
        pathParams: { token: tokenId },
        headers: withIdempotency(),
      });
      break;
    }

    case 'updateState': {
      const tokenId = this.getNodeParameter('tokenId', index) as string;
      const newState = this.getNodeParameter('newState', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.TOKEN_UPDATE_STATE,
        pathParams: { token: tokenId },
        body: { state: newState },
        headers: withIdempotency(),
      });
      break;
    }

    case 'simulate': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const digitalWallet = this.getNodeParameter('digitalWallet', index) as string;
      const tokenizationResult = this.getNodeParameter('tokenizationResult', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.SIMULATE_TOKEN,
        body: {
          card_token: cardToken,
          digital_wallet: digitalWallet,
          tokenization_result: tokenizationResult,
        },
        headers: withIdempotency(),
      });
      break;
    }
  }

  const executionData = this.helpers.constructExecutionMetaData(
    this.helpers.returnJsonArray(responseData),
    { itemData: { item: index } },
  );

  return executionData;
}
