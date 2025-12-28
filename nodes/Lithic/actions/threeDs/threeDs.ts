/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, INodeExecutionData, IDataObject, INodeProperties } from 'n8n-workflow';
import { lithicApiRequest, withIdempotency } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';

/**
 * Three DS Resource (3D Secure)
 *
 * Operations for 3D Secure authentication flows.
 * 3DS is a security protocol that adds an extra layer of authentication
 * for online card-not-present transactions.
 */

export const threeDsOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
      },
    },
    options: [
      { name: 'Authenticate', value: 'authenticate', description: 'Initiate 3DS authentication', action: 'Authenticate 3DS' },
      { name: 'Get Authentication', value: 'get', description: 'Get 3DS authentication details', action: 'Get 3DS authentication' },
      { name: 'Simulate Challenge', value: 'simulateChallenge', description: 'Simulate a 3DS challenge (sandbox)', action: 'Simulate 3DS challenge' },
      { name: 'Challenge Response', value: 'challengeResponse', description: 'Submit challenge response', action: 'Submit challenge response' },
    ],
    default: 'get',
  },
];

export const threeDsFields: INodeProperties[] = [
  // ----------------------------------
  //         threeDs: authenticate
  // ----------------------------------
  {
    displayName: 'Card Token',
    name: 'cardToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['authenticate'],
      },
    },
    default: '',
    description: 'Token of the card to authenticate',
  },
  {
    displayName: 'Transaction Amount (Cents)',
    name: 'amount',
    type: 'number',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['authenticate'],
      },
    },
    default: 0,
    description: 'Transaction amount in cents',
  },
  {
    displayName: 'Currency',
    name: 'currency',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['authenticate'],
      },
    },
    default: 'USD',
    description: 'Three-letter ISO 4217 currency code',
  },
  {
    displayName: 'Merchant Info',
    name: 'merchantInfo',
    type: 'collection',
    placeholder: 'Add Merchant Info',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['authenticate'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Merchant ID',
        name: 'id',
        type: 'string',
        default: '',
        description: 'Merchant identifier',
      },
      {
        displayName: 'Merchant Name',
        name: 'name',
        type: 'string',
        default: '',
        description: 'Name of the merchant',
      },
      {
        displayName: 'MCC',
        name: 'mcc',
        type: 'string',
        default: '',
        description: 'Merchant Category Code',
      },
      {
        displayName: 'Country',
        name: 'country',
        type: 'string',
        default: '',
        description: 'Two-letter ISO 3166-1 country code',
      },
    ],
  },
  {
    displayName: 'Additional Options',
    name: 'additionalOptions',
    type: 'collection',
    placeholder: 'Add Option',
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['authenticate'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Device Channel',
        name: 'deviceChannel',
        type: 'options',
        options: [
          { name: 'App', value: 'APP' },
          { name: 'Browser', value: 'BROWSER' },
          { name: '3DS Requestor Initiated', value: '3DS_REQUESTOR_INITIATED' },
        ],
        default: 'BROWSER',
        description: 'Channel of the authentication',
      },
      {
        displayName: 'Browser Info (JSON)',
        name: 'browserInfo',
        type: 'json',
        default: '{}',
        description: 'Browser information for browser channel authentication',
      },
      {
        displayName: 'Challenge Requested',
        name: 'challengeRequested',
        type: 'boolean',
        default: false,
        description: 'Whether to request a challenge',
      },
    ],
  },

  // ----------------------------------
  //         threeDs: get
  // ----------------------------------
  {
    displayName: 'Authentication Token',
    name: 'authToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['get', 'challengeResponse'],
      },
    },
    default: '',
    description: 'Token of the 3DS authentication',
  },

  // ----------------------------------
  //         threeDs: simulateChallenge
  // ----------------------------------
  {
    displayName: 'Card Token',
    name: 'cardToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['simulateChallenge'],
      },
    },
    default: '',
    description: 'Token of the card for the simulation',
  },
  {
    displayName: 'Transaction Token',
    name: 'transactionToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['simulateChallenge'],
      },
    },
    default: '',
    description: 'Token of the transaction',
  },

  // ----------------------------------
  //         threeDs: challengeResponse
  // ----------------------------------
  {
    displayName: 'Challenge Response',
    name: 'challengeResponseValue',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['threeDs'],
        operation: ['challengeResponse'],
      },
    },
    default: '',
    description: 'Response to the 3DS challenge',
  },
];

/**
 * Execute 3DS operations
 */
export async function executeThreeDs(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'authenticate': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const amount = this.getNodeParameter('amount', index) as number;
      const currency = this.getNodeParameter('currency', index) as string;
      const merchantInfo = this.getNodeParameter('merchantInfo', index) as IDataObject;
      const additionalOptions = this.getNodeParameter('additionalOptions', index, {}) as IDataObject;

      const body: IDataObject = {
        card_token: cardToken,
        transaction: {
          amount,
          currency,
        },
        merchant: merchantInfo,
      };

      if (additionalOptions.deviceChannel) {
        body.device_channel = additionalOptions.deviceChannel;
      }
      if (additionalOptions.browserInfo) {
        body.browser_info = JSON.parse(additionalOptions.browserInfo as string);
      }
      if (additionalOptions.challengeRequested !== undefined) {
        body.challenge_requested = additionalOptions.challengeRequested;
      }

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.THREE_DS_AUTHENTICATE,
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'get': {
      const authToken = this.getNodeParameter('authToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.THREE_DS_AUTH,
        pathParams: { token: authToken },
      });
      break;
    }

    case 'simulateChallenge': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const transactionToken = this.getNodeParameter('transactionToken', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.THREE_DS_SIMULATE,
        body: {
          card_token: cardToken,
          transaction_token: transactionToken,
        },
        headers: withIdempotency(),
      });
      break;
    }

    case 'challengeResponse': {
      const authToken = this.getNodeParameter('authToken', index) as string;
      const challengeResponseValue = this.getNodeParameter('challengeResponseValue', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.THREE_DS_CHALLENGE,
        pathParams: { token: authToken },
        body: {
          challenge_response: challengeResponseValue,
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
