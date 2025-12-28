/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, INodeExecutionData, IDataObject, INodeProperties } from 'n8n-workflow';
import { lithicApiRequest, lithicApiRequestAllItems } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';

/**
 * Report Resource
 *
 * Operations for managing settlement reports.
 * Settlement reports contain transaction details for reconciliation.
 */

export const reportOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['report'],
      },
    },
    options: [
      { name: 'Get Settlement Report', value: 'getSettlement', description: 'Get a settlement report', action: 'Get settlement report' },
      { name: 'List Settlement Reports', value: 'listSettlement', description: 'List all settlement reports', action: 'List settlement reports' },
      { name: 'Get Report Details', value: 'getDetails', description: 'Get detailed breakdown of a report', action: 'Get report details' },
      { name: 'Download Report', value: 'download', description: 'Download report file', action: 'Download report' },
    ],
    default: 'listSettlement',
  },
];

export const reportFields: INodeProperties[] = [
  // ----------------------------------
  //         report: getSettlement, getDetails, download
  // ----------------------------------
  {
    displayName: 'Report Token',
    name: 'reportToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['report'],
        operation: ['getSettlement', 'getDetails', 'download'],
      },
    },
    default: '',
    description: 'Unique identifier for the report',
  },

  // ----------------------------------
  //         report: listSettlement
  // ----------------------------------
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    displayOptions: {
      show: {
        resource: ['report'],
        operation: ['listSettlement'],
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
        resource: ['report'],
        operation: ['listSettlement'],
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
        resource: ['report'],
        operation: ['listSettlement'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Begin Date',
        name: 'begin',
        type: 'dateTime',
        default: '',
        description: 'Filter reports after this date',
      },
      {
        displayName: 'End Date',
        name: 'end',
        type: 'dateTime',
        default: '',
        description: 'Filter reports before this date',
      },
      {
        displayName: 'Financial Account Token',
        name: 'financialAccountToken',
        type: 'string',
        default: '',
        description: 'Filter by financial account token',
      },
    ],
  },

  // ----------------------------------
  //         report: download
  // ----------------------------------
  {
    displayName: 'Format',
    name: 'format',
    type: 'options',
    displayOptions: {
      show: {
        resource: ['report'],
        operation: ['download'],
      },
    },
    options: [
      { name: 'CSV', value: 'csv' },
      { name: 'JSON', value: 'json' },
    ],
    default: 'csv',
    description: 'Format of the downloaded report',
  },

  // ----------------------------------
  //         report: getDetails
  // ----------------------------------
  {
    displayName: 'Detail Options',
    name: 'detailOptions',
    type: 'collection',
    placeholder: 'Add Option',
    displayOptions: {
      show: {
        resource: ['report'],
        operation: ['getDetails'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Include Transactions',
        name: 'includeTransactions',
        type: 'boolean',
        default: true,
        description: 'Whether to include transaction details',
      },
      {
        displayName: 'Include Line Items',
        name: 'includeLineItems',
        type: 'boolean',
        default: true,
        description: 'Whether to include line item details',
      },
    ],
  },
];

/**
 * Execute report operations
 */
export async function executeReport(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'getSettlement': {
      const reportToken = this.getNodeParameter('reportToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.REPORT_SETTLEMENT,
        pathParams: { token: reportToken },
      });
      break;
    }

    case 'listSettlement': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.begin) qs.begin = filters.begin;
      if (filters.end) qs.end = filters.end;
      if (filters.financialAccountToken) qs.financial_account_token = filters.financialAccountToken;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.REPORTS_SETTLEMENT,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.REPORTS_SETTLEMENT,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'getDetails': {
      const reportToken = this.getNodeParameter('reportToken', index) as string;
      const detailOptions = this.getNodeParameter('detailOptions', index, {}) as IDataObject;

      const qs: IDataObject = {};
      if (detailOptions.includeTransactions !== undefined) {
        qs.include_transactions = detailOptions.includeTransactions;
      }
      if (detailOptions.includeLineItems !== undefined) {
        qs.include_line_items = detailOptions.includeLineItems;
      }

      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.REPORT_DETAILS,
        pathParams: { token: reportToken },
        qs,
      });
      break;
    }

    case 'download': {
      const reportToken = this.getNodeParameter('reportToken', index) as string;
      const format = this.getNodeParameter('format', index, 'csv') as string;

      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.REPORT_DOWNLOAD,
        pathParams: { token: reportToken },
        qs: { format },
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
