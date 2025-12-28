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
 * Account Resource
 *
 * Operations for managing Lithic accounts, balances, and credit configuration.
 */

export const accountOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['account'],
      },
    },
    options: [
      { name: 'Create Account', value: 'create', description: 'Create a new account', action: 'Create an account' },
      { name: 'Get Account', value: 'get', description: 'Get an account by token', action: 'Get an account' },
      { name: 'Update Account', value: 'update', description: 'Update an account', action: 'Update an account' },
      { name: 'List Accounts', value: 'list', description: 'List all accounts', action: 'List accounts' },
      { name: 'Get Account Balance', value: 'getBalance', description: 'Get account balance', action: 'Get account balance' },
      { name: 'Get Credit Configuration', value: 'getCreditConfig', description: 'Get credit configuration', action: 'Get credit configuration' },
      { name: 'Update Credit Configuration', value: 'updateCreditConfig', description: 'Update credit configuration', action: 'Update credit configuration' },
      { name: 'Get Account Limits', value: 'getLimits', description: 'Get account limits', action: 'Get account limits' },
      { name: 'Get Account Statements', value: 'getStatements', description: 'Get account statements', action: 'Get account statements' },
      { name: 'Get Account Spend', value: 'getSpend', description: 'Get account spend', action: 'Get account spend' },
    ],
    default: 'list',
  },
];

export const accountFields: INodeProperties[] = [
  // Account Token field
  {
    displayName: 'Account Token',
    name: 'accountToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['account'],
        operation: ['get', 'update', 'getBalance', 'getCreditConfig', 'updateCreditConfig', 'getLimits', 'getStatements', 'getSpend'],
      },
    },
    default: '',
    description: 'Unique identifier for the account',
  },

  // Create Account fields
  {
    displayName: 'Create Options',
    name: 'createOptions',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['account'],
        operation: ['create'],
      },
    },
    default: {},
    options: [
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
        options: [
          { name: 'Annually', value: 'ANNUALLY' },
          { name: 'Forever', value: 'FOREVER' },
          { name: 'Monthly', value: 'MONTHLY' },
          { name: 'Transaction', value: 'TRANSACTION' },
        ],
        default: 'MONTHLY',
        description: 'Duration for spend limit',
      },
      {
        displayName: 'State',
        name: 'state',
        type: 'options',
        options: [
          { name: 'Active', value: 'ACTIVE' },
          { name: 'Paused', value: 'PAUSED' },
        ],
        default: 'ACTIVE',
        description: 'Initial state of the account',
      },
      {
        displayName: 'Verification Address',
        name: 'verificationAddress',
        type: 'json',
        default: '{}',
        description: 'Address for verification',
      },
    ],
  },

  // Update Account fields
  {
    displayName: 'Update Fields',
    name: 'updateFields',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['account'],
        operation: ['update'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Daily Spend Limit (cents)',
        name: 'dailySpendLimit',
        type: 'number',
        default: 0,
        description: 'Daily spending limit in cents',
      },
      {
        displayName: 'Lifetime Spend Limit (cents)',
        name: 'lifetimeSpendLimit',
        type: 'number',
        default: 0,
        description: 'Lifetime spending limit in cents',
      },
      {
        displayName: 'Monthly Spend Limit (cents)',
        name: 'monthlySpendLimit',
        type: 'number',
        default: 0,
        description: 'Monthly spending limit in cents',
      },
      {
        displayName: 'State',
        name: 'state',
        type: 'options',
        options: [
          { name: 'Active', value: 'ACTIVE' },
          { name: 'Paused', value: 'PAUSED' },
        ],
        default: 'ACTIVE',
        description: 'New state for the account',
      },
      {
        displayName: 'Verification Address',
        name: 'verificationAddress',
        type: 'json',
        default: '{}',
        description: 'Address for verification',
      },
    ],
  },

  // Update Credit Configuration fields
  {
    displayName: 'Credit Configuration',
    name: 'creditConfig',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['account'],
        operation: ['updateCreditConfig'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Credit Limit (cents)',
        name: 'creditLimit',
        type: 'number',
        default: 0,
        description: 'Credit limit in cents',
      },
      {
        displayName: 'External Bank Account Token',
        name: 'externalBankAccountToken',
        type: 'string',
        default: '',
        description: 'External bank account for payments',
      },
    ],
  },

  // List options
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    displayOptions: {
      show: {
        resource: ['account'],
        operation: ['list', 'getStatements'],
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
        resource: ['account'],
        operation: ['list', 'getStatements'],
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
        resource: ['account'],
        operation: ['list'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Begin Date',
        name: 'begin',
        type: 'dateTime',
        default: '',
        description: 'Filter accounts created after this date',
      },
      {
        displayName: 'End Date',
        name: 'end',
        type: 'dateTime',
        default: '',
        description: 'Filter accounts created before this date',
      },
    ],
  },
];

/**
 * Execute account operations
 */
export async function executeAccount(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'create': {
      const createOptions = this.getNodeParameter('createOptions', index) as IDataObject;
      const body: IDataObject = {};

      if (createOptions.spendLimit !== undefined) {
        body.spend_limit = createOptions.spendLimit;
      }
      if (createOptions.spendLimitDuration) {
        body.spend_limit_duration = createOptions.spendLimitDuration;
      }
      if (createOptions.state) {
        body.state = createOptions.state;
      }
      if (createOptions.verificationAddress) {
        body.verification_address = typeof createOptions.verificationAddress === 'string'
          ? JSON.parse(createOptions.verificationAddress)
          : createOptions.verificationAddress;
      }

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.ACCOUNTS,
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'get': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.ACCOUNT,
        pathParams: { token: accountToken },
      });
      break;
    }

    case 'update': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      const updateFields = this.getNodeParameter('updateFields', index) as IDataObject;
      const body: IDataObject = {};

      if (updateFields.dailySpendLimit !== undefined) {
        body.daily_spend_limit = updateFields.dailySpendLimit;
      }
      if (updateFields.lifetimeSpendLimit !== undefined) {
        body.lifetime_spend_limit = updateFields.lifetimeSpendLimit;
      }
      if (updateFields.monthlySpendLimit !== undefined) {
        body.monthly_spend_limit = updateFields.monthlySpendLimit;
      }
      if (updateFields.state) {
        body.state = updateFields.state;
      }
      if (updateFields.verificationAddress) {
        body.verification_address = typeof updateFields.verificationAddress === 'string'
          ? JSON.parse(updateFields.verificationAddress)
          : updateFields.verificationAddress;
      }

      responseData = await lithicApiRequest(this, {
        method: 'PATCH',
        endpoint: API_PATHS.ACCOUNT,
        pathParams: { token: accountToken },
        body,
      });
      break;
    }

    case 'list': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.begin) {
        qs.begin = filters.begin;
      }
      if (filters.end) {
        qs.end = filters.end;
      }

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.ACCOUNTS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.ACCOUNTS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'getBalance': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.ACCOUNT_BALANCE,
        pathParams: { token: accountToken },
      });
      break;
    }

    case 'getCreditConfig': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.ACCOUNT_CREDIT_CONFIG,
        pathParams: { token: accountToken },
      });
      break;
    }

    case 'updateCreditConfig': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      const creditConfig = this.getNodeParameter('creditConfig', index) as IDataObject;
      const body: IDataObject = {};

      if (creditConfig.creditLimit !== undefined) {
        body.credit_limit = creditConfig.creditLimit;
      }
      if (creditConfig.externalBankAccountToken) {
        body.external_bank_account_token = creditConfig.externalBankAccountToken;
      }

      responseData = await lithicApiRequest(this, {
        method: 'PATCH',
        endpoint: API_PATHS.ACCOUNT_CREDIT_CONFIG,
        pathParams: { token: accountToken },
        body,
      });
      break;
    }

    case 'getLimits': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.ACCOUNT_LIMITS,
        pathParams: { token: accountToken },
      });
      break;
    }

    case 'getStatements': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.ACCOUNT_STATEMENTS,
          pathParams: { token: accountToken },
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.ACCOUNT_STATEMENTS,
          pathParams: { token: accountToken },
          qs: { page_size: limit },
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'getSpend': {
      const accountToken = this.getNodeParameter('accountToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.ACCOUNT_SPEND,
        pathParams: { token: accountToken },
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
