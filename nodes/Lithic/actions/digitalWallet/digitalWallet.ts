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
 * Digital Wallet Resource
 *
 * Operations for provisioning cards to digital wallets like Apple Pay,
 * Google Pay, and Samsung Pay.
 */

export const digitalWalletOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
      },
    },
    options: [
      { name: 'Provision Apple Pay', value: 'provisionApplePay', description: 'Provision card for Apple Pay', action: 'Provision Apple Pay' },
      { name: 'Provision Google Pay', value: 'provisionGooglePay', description: 'Provision card for Google Pay', action: 'Provision Google Pay' },
      { name: 'Provision Samsung Pay', value: 'provisionSamsungPay', description: 'Provision card for Samsung Pay', action: 'Provision Samsung Pay' },
      { name: 'Get Tokenization Status', value: 'getTokenizationStatus', description: 'Get tokenization status for a card', action: 'Get tokenization status' },
      { name: 'Get Token by DPAN', value: 'getByDpan', description: 'Get token by device primary account number', action: 'Get token by DPAN' },
      { name: 'List Digital Wallet Tokens', value: 'listTokens', description: 'List all digital wallet tokens', action: 'List digital wallet tokens' },
    ],
    default: 'getTokenizationStatus',
  },
];

export const digitalWalletFields: INodeProperties[] = [
  // Card Token (used by provision and status operations)
  {
    displayName: 'Card Token',
    name: 'cardToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionApplePay', 'provisionGooglePay', 'provisionSamsungPay', 'getTokenizationStatus'],
      },
    },
    default: '',
    description: 'Unique identifier for the card',
  },

  // ----------------------------------
  //         digitalWallet: provisionApplePay
  // ----------------------------------
  {
    displayName: 'Certificate',
    name: 'certificate',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionApplePay'],
      },
    },
    default: '',
    description: 'Apple Pay certificate from the device',
  },
  {
    displayName: 'Nonce',
    name: 'nonce',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionApplePay'],
      },
    },
    default: '',
    description: 'Nonce from the device',
  },
  {
    displayName: 'Nonce Signature',
    name: 'nonceSignature',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionApplePay'],
      },
    },
    default: '',
    description: 'Signature of the nonce from the device',
  },

  // ----------------------------------
  //         digitalWallet: provisionGooglePay
  // ----------------------------------
  {
    displayName: 'Client Device ID',
    name: 'clientDeviceId',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionGooglePay'],
      },
    },
    default: '',
    description: 'Client device ID from Google Pay SDK',
  },
  {
    displayName: 'Client Wallet Account ID',
    name: 'clientWalletAccountId',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionGooglePay'],
      },
    },
    default: '',
    description: 'Client wallet account ID from Google Pay SDK',
  },

  // ----------------------------------
  //         digitalWallet: provisionSamsungPay
  // ----------------------------------
  {
    displayName: 'Device ID',
    name: 'deviceId',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionSamsungPay'],
      },
    },
    default: '',
    description: 'Device ID from Samsung Pay SDK',
  },
  {
    displayName: 'Wallet User ID',
    name: 'walletUserId',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['provisionSamsungPay'],
      },
    },
    default: '',
    description: 'Wallet user ID from Samsung Pay SDK',
  },

  // ----------------------------------
  //         digitalWallet: getByDpan
  // ----------------------------------
  {
    displayName: 'DPAN',
    name: 'dpan',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['getByDpan'],
      },
    },
    default: '',
    description: 'Device Primary Account Number',
  },

  // ----------------------------------
  //         digitalWallet: listTokens
  // ----------------------------------
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    displayOptions: {
      show: {
        resource: ['digitalWallet'],
        operation: ['listTokens'],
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
        resource: ['digitalWallet'],
        operation: ['listTokens'],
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
        resource: ['digitalWallet'],
        operation: ['listTokens'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Card Token',
        name: 'cardToken',
        type: 'string',
        default: '',
        description: 'Filter by card token',
      },
      {
        displayName: 'Digital Wallet Type',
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
      {
        displayName: 'Status',
        name: 'status',
        type: 'options',
        options: [
          { name: 'Active', value: 'ACTIVE' },
          { name: 'Inactive', value: 'INACTIVE' },
          { name: 'Suspended', value: 'SUSPENDED' },
          { name: 'Pending Activation', value: 'PENDING_ACTIVATION' },
        ],
        default: '',
        description: 'Filter by token status',
      },
    ],
  },
];

/**
 * Execute digital wallet operations
 */
export async function executeDigitalWallet(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'provisionApplePay': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const certificate = this.getNodeParameter('certificate', index) as string;
      const nonce = this.getNodeParameter('nonce', index) as string;
      const nonceSignature = this.getNodeParameter('nonceSignature', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.PROVISION_APPLE_PAY,
        pathParams: { token: cardToken },
        body: {
          certificate,
          nonce,
          nonce_signature: nonceSignature,
        },
        headers: withIdempotency(),
      });
      break;
    }

    case 'provisionGooglePay': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const clientDeviceId = this.getNodeParameter('clientDeviceId', index) as string;
      const clientWalletAccountId = this.getNodeParameter('clientWalletAccountId', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.PROVISION_GOOGLE_PAY,
        pathParams: { token: cardToken },
        body: {
          client_device_id: clientDeviceId,
          client_wallet_account_id: clientWalletAccountId,
        },
        headers: withIdempotency(),
      });
      break;
    }

    case 'provisionSamsungPay': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const deviceId = this.getNodeParameter('deviceId', index) as string;
      const walletUserId = this.getNodeParameter('walletUserId', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.PROVISION_SAMSUNG_PAY,
        pathParams: { token: cardToken },
        body: {
          device_id: deviceId,
          wallet_user_id: walletUserId,
        },
        headers: withIdempotency(),
      });
      break;
    }

    case 'getTokenizationStatus': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.TOKENIZATION_STATUS,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'getByDpan': {
      const dpan = this.getNodeParameter('dpan', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.TOKEN_BY_DPAN,
        pathParams: { dpan },
      });
      break;
    }

    case 'listTokens': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.cardToken) qs.card_token = filters.cardToken;
      if (filters.digitalWallet) qs.digital_wallet = filters.digitalWallet;
      if (filters.status) qs.status = filters.status;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.DIGITAL_WALLET_TOKENS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.DIGITAL_WALLET_TOKENS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }
  }

  const executionData = this.helpers.constructExecutionMetaData(
    this.helpers.returnJsonArray(responseData),
    { itemData: { item: index } },
  );

  return executionData;
}
