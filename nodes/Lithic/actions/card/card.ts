/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, INodeExecutionData, IDataObject, INodeProperties } from 'n8n-workflow';
import {
  lithicApiRequest,
  lithicApiRequestAllItems,
  withIdempotency,
} from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';
import { CARD_TYPE_OPTIONS, CARD_STATE_OPTIONS, SPEND_LIMIT_DURATION_OPTIONS } from '../../constants/cardStates';

/**
 * Card Resource
 *
 * Operations for managing Lithic cards including creation, updates,
 * provisioning, and sensitive data access.
 */

export const cardOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['card'],
      },
    },
    options: [
      { name: 'Create Card', value: 'create', description: 'Create a new card', action: 'Create a card' },
      { name: 'Get Card', value: 'get', description: 'Get a card by token', action: 'Get a card' },
      { name: 'Update Card', value: 'update', description: 'Update a card', action: 'Update a card' },
      { name: 'List Cards', value: 'list', description: 'List all cards', action: 'List cards' },
      { name: 'Provision Digital Wallet', value: 'provision', description: 'Provision card for digital wallet', action: 'Provision digital wallet' },
      { name: 'Get Provision Status', value: 'getProvisionStatus', description: 'Get provisioning status', action: 'Get provision status' },
      { name: 'Reissue Card', value: 'reissue', description: 'Reissue a card with new PAN', action: 'Reissue a card' },
      { name: 'Renew Card', value: 'renew', description: 'Renew a card with same PAN', action: 'Renew a card' },
      { name: 'Get Card Embed URL', value: 'getEmbed', description: 'Get embeddable card display URL', action: 'Get embed URL' },
      { name: 'Get Card PAN', value: 'getPan', description: 'Get card PAN (Primary Account Number)', action: 'Get card PAN' },
      { name: 'Get Card CVV', value: 'getCvv', description: 'Get card CVV', action: 'Get card CVV' },
      { name: 'Get Card PIN', value: 'getPin', description: 'Get card PIN', action: 'Get card PIN' },
      { name: 'Set Card PIN', value: 'setPin', description: 'Set card PIN', action: 'Set card PIN' },
      { name: 'Get Spend Limits', value: 'getSpendLimits', description: 'Get card spend limits', action: 'Get spend limits' },
      { name: 'Update Spend Limits', value: 'updateSpendLimits', description: 'Update card spend limits', action: 'Update spend limits' },
      { name: 'Search Cards', value: 'search', description: 'Search cards by criteria', action: 'Search cards' },
    ],
    default: 'list',
  },
];

export const cardFields: INodeProperties[] = [
  // Card Token field (used by most operations)
  {
    displayName: 'Card Token',
    name: 'cardToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['get', 'update', 'provision', 'getProvisionStatus', 'reissue', 'renew', 'getEmbed', 'getPan', 'getCvv', 'getPin', 'setPin', 'getSpendLimits', 'updateSpendLimits'],
      },
    },
    default: '',
    description: 'Unique identifier for the card',
  },

  // Create Card fields
  {
    displayName: 'Card Type',
    name: 'type',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['create'],
      },
    },
    options: CARD_TYPE_OPTIONS,
    default: 'VIRTUAL',
    description: 'Type of card to create',
  },
  {
    displayName: 'Account Token',
    name: 'accountToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['create'],
      },
    },
    default: '',
    description: 'Account token to associate with the card',
  },
  {
    displayName: 'Additional Fields',
    name: 'additionalFields',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['create'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Card Program Token',
        name: 'cardProgramToken',
        type: 'string',
        default: '',
        description: 'Card program to use for this card',
      },
      {
        displayName: 'Digital Card Art Token',
        name: 'digitalCardArtToken',
        type: 'string',
        default: '',
        description: 'Digital card art to use',
      },
      {
        displayName: 'Memo',
        name: 'memo',
        type: 'string',
        default: '',
        description: 'Memo for the card',
      },
      {
        displayName: 'PIN',
        name: 'pin',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        description: 'Initial PIN for the card',
      },
      {
        displayName: 'Product ID',
        name: 'productId',
        type: 'string',
        default: '',
        description: 'Product ID for physical cards',
      },
      {
        displayName: 'Spend Limit (cents)',
        name: 'spendLimit',
        type: 'number',
        default: 0,
        description: 'Spending limit in cents',
      },
      {
        displayName: 'Spend Limit Duration',
        name: 'spendLimitDuration',
        type: 'options',
        options: SPEND_LIMIT_DURATION_OPTIONS,
        default: 'MONTHLY',
        description: 'Duration for spend limit',
      },
      {
        displayName: 'State',
        name: 'state',
        type: 'options',
        options: CARD_STATE_OPTIONS,
        default: 'OPEN',
        description: 'Initial state of the card',
      },
    ],
  },

  // Update Card fields
  {
    displayName: 'Update Fields',
    name: 'updateFields',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['update'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Auth Rule Token',
        name: 'authRuleToken',
        type: 'string',
        default: '',
        description: 'Auth rule to apply to the card',
      },
      {
        displayName: 'Digital Card Art Token',
        name: 'digitalCardArtToken',
        type: 'string',
        default: '',
        description: 'Digital card art to use',
      },
      {
        displayName: 'Memo',
        name: 'memo',
        type: 'string',
        default: '',
        description: 'Memo for the card',
      },
      {
        displayName: 'PIN',
        name: 'pin',
        type: 'string',
        typeOptions: { password: true },
        default: '',
        description: 'New PIN for the card',
      },
      {
        displayName: 'Spend Limit (cents)',
        name: 'spendLimit',
        type: 'number',
        default: 0,
        description: 'Spending limit in cents',
      },
      {
        displayName: 'Spend Limit Duration',
        name: 'spendLimitDuration',
        type: 'options',
        options: SPEND_LIMIT_DURATION_OPTIONS,
        default: 'MONTHLY',
        description: 'Duration for spend limit',
      },
      {
        displayName: 'State',
        name: 'state',
        type: 'options',
        options: CARD_STATE_OPTIONS,
        default: 'OPEN',
        description: 'New state for the card',
      },
    ],
  },

  // Provision fields
  {
    displayName: 'Wallet Type',
    name: 'walletType',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['provision'],
      },
    },
    options: [
      { name: 'Apple Pay', value: 'APPLE_PAY' },
      { name: 'Google Pay', value: 'GOOGLE_PAY' },
      { name: 'Samsung Pay', value: 'SAMSUNG_PAY' },
    ],
    default: 'APPLE_PAY',
    description: 'Digital wallet type to provision for',
  },
  {
    displayName: 'Provision Options',
    name: 'provisionOptions',
    type: 'collection',
    placeholder: 'Add Option',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['provision'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Certificate',
        name: 'certificate',
        type: 'string',
        default: '',
        description: 'Certificate for provisioning (Apple Pay)',
      },
      {
        displayName: 'Client Device ID',
        name: 'clientDeviceId',
        type: 'string',
        default: '',
        description: 'Client device identifier',
      },
      {
        displayName: 'Client Wallet Account ID',
        name: 'clientWalletAccountId',
        type: 'string',
        default: '',
        description: 'Client wallet account identifier',
      },
      {
        displayName: 'Nonce',
        name: 'nonce',
        type: 'string',
        default: '',
        description: 'Nonce for provisioning (Apple Pay)',
      },
      {
        displayName: 'Nonce Signature',
        name: 'nonceSignature',
        type: 'string',
        default: '',
        description: 'Nonce signature for provisioning (Apple Pay)',
      },
    ],
  },

  // Set PIN field
  {
    displayName: 'New PIN',
    name: 'newPin',
    type: 'string',
    typeOptions: { password: true },
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['setPin'],
      },
    },
    default: '',
    description: 'New PIN for the card',
  },

  // Update Spend Limits fields
  {
    displayName: 'Spend Limit (cents)',
    name: 'spendLimitAmount',
    type: 'number',
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['updateSpendLimits'],
      },
    },
    default: 0,
    description: 'New spending limit in cents',
  },
  {
    displayName: 'Spend Limit Duration',
    name: 'spendLimitDurationType',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['updateSpendLimits'],
      },
    },
    options: SPEND_LIMIT_DURATION_OPTIONS,
    default: 'MONTHLY',
    description: 'Duration for the spend limit',
  },

  // List/Search options
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['list', 'search'],
      },
    },
    default: false,
    description: 'Whether to return all results or only up to a given limit',
  },
  {
    displayName: 'Limit',
    name: 'limit',
    type: 'number',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['list', 'search'],
        returnAll: [false],
      },
    },
    typeOptions: {
      minValue: 1,
      maxValue: 1000,
    },
    default: 50,
    description: 'Max number of results to return',
  },
  {
    displayName: 'Filters',
    name: 'filters',
    type: 'collection',
    placeholder: 'Add Filter',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['list', 'search'],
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
        displayName: 'Begin Date',
        name: 'begin',
        type: 'dateTime',
        default: '',
        description: 'Filter cards created after this date',
      },
      {
        displayName: 'Card Program Token',
        name: 'cardProgramToken',
        type: 'string',
        default: '',
        description: 'Filter by card program token',
      },
      {
        displayName: 'End Date',
        name: 'end',
        type: 'dateTime',
        default: '',
        description: 'Filter cards created before this date',
      },
      {
        displayName: 'State',
        name: 'state',
        type: 'options',
        options: CARD_STATE_OPTIONS,
        default: '',
        description: 'Filter by card state',
      },
    ],
  },

  // Reissue options
  {
    displayName: 'Reissue Options',
    name: 'reissueOptions',
    type: 'collection',
    placeholder: 'Add Option',
    displayOptions: {
      show: {
        resource: ['card'],
        operation: ['reissue'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Product ID',
        name: 'productId',
        type: 'string',
        default: '',
        description: 'Product ID for the reissued card',
      },
      {
        displayName: 'Carrier',
        name: 'carrier',
        type: 'json',
        default: '{}',
        description: 'Carrier information for shipping',
      },
      {
        displayName: 'Shipping Address',
        name: 'shippingAddress',
        type: 'json',
        default: '{}',
        description: 'Shipping address for the card',
      },
      {
        displayName: 'Shipping Method',
        name: 'shippingMethod',
        type: 'options',
        options: [
          { name: 'Standard', value: 'STANDARD' },
          { name: 'Express', value: 'EXPRESS' },
          { name: 'Priority', value: 'PRIORITY' },
          { name: '2-Day', value: '2_DAY' },
          { name: 'Expedited', value: 'EXPEDITED' },
        ],
        default: 'STANDARD',
        description: 'Shipping method for physical card',
      },
    ],
  },
];

/**
 * Execute card operations
 */
export async function executeCard(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'create': {
      const type = this.getNodeParameter('type', index) as string;
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      const additionalFields = this.getNodeParameter('additionalFields', index) as IDataObject;

      const body: IDataObject = {
        type,
        account_token: accountToken,
      };

      if (additionalFields.cardProgramToken) {
        body.card_program_token = additionalFields.cardProgramToken;
      }
      if (additionalFields.digitalCardArtToken) {
        body.digital_card_art_token = additionalFields.digitalCardArtToken;
      }
      if (additionalFields.memo) {
        body.memo = additionalFields.memo;
      }
      if (additionalFields.pin) {
        body.pin = additionalFields.pin;
      }
      if (additionalFields.productId) {
        body.product_id = additionalFields.productId;
      }
      if (additionalFields.spendLimit !== undefined) {
        body.spend_limit = additionalFields.spendLimit;
      }
      if (additionalFields.spendLimitDuration) {
        body.spend_limit_duration = additionalFields.spendLimitDuration;
      }
      if (additionalFields.state) {
        body.state = additionalFields.state;
      }

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.CARDS,
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'get': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'update': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const updateFields = this.getNodeParameter('updateFields', index) as IDataObject;

      const body: IDataObject = {};

      if (updateFields.authRuleToken) {
        body.auth_rule_token = updateFields.authRuleToken;
      }
      if (updateFields.digitalCardArtToken) {
        body.digital_card_art_token = updateFields.digitalCardArtToken;
      }
      if (updateFields.memo) {
        body.memo = updateFields.memo;
      }
      if (updateFields.pin) {
        body.pin = updateFields.pin;
      }
      if (updateFields.spendLimit !== undefined) {
        body.spend_limit = updateFields.spendLimit;
      }
      if (updateFields.spendLimitDuration) {
        body.spend_limit_duration = updateFields.spendLimitDuration;
      }
      if (updateFields.state) {
        body.state = updateFields.state;
      }

      responseData = await lithicApiRequest(this, {
        method: 'PATCH',
        endpoint: API_PATHS.CARD,
        pathParams: { token: cardToken },
        body,
      });
      break;
    }

    case 'list': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.accountToken) {
        qs.account_token = filters.accountToken;
      }
      if (filters.begin) {
        qs.begin = filters.begin;
      }
      if (filters.cardProgramToken) {
        qs.card_program_token = filters.cardProgramToken;
      }
      if (filters.end) {
        qs.end = filters.end;
      }
      if (filters.state) {
        qs.state = filters.state;
      }

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.CARDS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.CARDS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'provision': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const walletType = this.getNodeParameter('walletType', index) as string;
      const provisionOptions = this.getNodeParameter('provisionOptions', index) as IDataObject;

      const body: IDataObject = {
        digital_wallet: walletType,
      };

      if (provisionOptions.certificate) {
        body.certificate = provisionOptions.certificate;
      }
      if (provisionOptions.clientDeviceId) {
        body.client_device_id = provisionOptions.clientDeviceId;
      }
      if (provisionOptions.clientWalletAccountId) {
        body.client_wallet_account_id = provisionOptions.clientWalletAccountId;
      }
      if (provisionOptions.nonce) {
        body.nonce = provisionOptions.nonce;
      }
      if (provisionOptions.nonceSignature) {
        body.nonce_signature = provisionOptions.nonceSignature;
      }

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.CARD_PROVISION,
        pathParams: { token: cardToken },
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'getProvisionStatus': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD_PROVISION,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'reissue': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const reissueOptions = this.getNodeParameter('reissueOptions', index) as IDataObject;

      const body: IDataObject = {};

      if (reissueOptions.productId) {
        body.product_id = reissueOptions.productId;
      }
      if (reissueOptions.carrier) {
        body.carrier = typeof reissueOptions.carrier === 'string' 
          ? JSON.parse(reissueOptions.carrier) 
          : reissueOptions.carrier;
      }
      if (reissueOptions.shippingAddress) {
        body.shipping_address = typeof reissueOptions.shippingAddress === 'string'
          ? JSON.parse(reissueOptions.shippingAddress)
          : reissueOptions.shippingAddress;
      }
      if (reissueOptions.shippingMethod) {
        body.shipping_method = reissueOptions.shippingMethod;
      }

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.CARD_REISSUE,
        pathParams: { token: cardToken },
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'renew': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.CARD_RENEW,
        pathParams: { token: cardToken },
        headers: withIdempotency(),
      });
      break;
    }

    case 'getEmbed': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD_EMBED,
        qs: { token: cardToken },
      });
      break;
    }

    case 'getPan': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD_PAN,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'getCvv': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD_CVV,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'getPin': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD_PIN,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'setPin': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const newPin = this.getNodeParameter('newPin', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.CARD_PIN,
        pathParams: { token: cardToken },
        body: { pin: newPin },
      });
      break;
    }

    case 'getSpendLimits': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.CARD_SPEND_LIMITS,
        pathParams: { token: cardToken },
      });
      break;
    }

    case 'updateSpendLimits': {
      const cardToken = this.getNodeParameter('cardToken', index) as string;
      const spendLimitAmount = this.getNodeParameter('spendLimitAmount', index) as number;
      const spendLimitDurationType = this.getNodeParameter('spendLimitDurationType', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.CARD_SPEND_LIMITS,
        pathParams: { token: cardToken },
        body: {
          spend_limit: spendLimitAmount,
          spend_limit_duration: spendLimitDurationType,
        },
      });
      break;
    }

    case 'search': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const body: IDataObject = {};

      if (filters.accountToken) {
        body.account_token = filters.accountToken;
      }
      if (filters.begin) {
        body.begin = filters.begin;
      }
      if (filters.cardProgramToken) {
        body.card_program_token = filters.cardProgramToken;
      }
      if (filters.end) {
        body.end = filters.end;
      }
      if (filters.state) {
        body.state = filters.state;
      }

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'POST',
          endpoint: API_PATHS.CARDS_SEARCH,
          body,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        body.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'POST',
          endpoint: API_PATHS.CARDS_SEARCH,
          body,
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
