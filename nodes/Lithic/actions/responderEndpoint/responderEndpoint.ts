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
 * Responder Endpoint Resource
 *
 * Operations for managing real-time decisioning endpoints.
 * Responder endpoints receive authorization requests for real-time decisions.
 */

export const responderEndpointOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['responderEndpoint'],
      },
    },
    options: [
      { name: 'Create', value: 'create', description: 'Create a responder endpoint', action: 'Create responder endpoint' },
      { name: 'Get', value: 'get', description: 'Get a responder endpoint', action: 'Get responder endpoint' },
      { name: 'Update', value: 'update', description: 'Update a responder endpoint', action: 'Update responder endpoint' },
      { name: 'Delete', value: 'delete', description: 'Delete a responder endpoint', action: 'Delete responder endpoint' },
      { name: 'List', value: 'list', description: 'List all responder endpoints', action: 'List responder endpoints' },
      { name: 'Check Health', value: 'checkHealth', description: 'Check endpoint health', action: 'Check endpoint health' },
    ],
    default: 'list',
  },
];

export const responderEndpointFields: INodeProperties[] = [
  // ----------------------------------
  //         responderEndpoint: create
  // ----------------------------------
  {
    displayName: 'Type',
    name: 'type',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['responderEndpoint'],
        operation: ['create'],
      },
    },
    options: [
      { name: 'Auth Stream Access', value: 'AUTH_STREAM_ACCESS' },
      { name: 'Three DS Decisioning', value: 'THREE_DS_DECISIONING' },
      { name: 'Tokenization Decisioning', value: 'TOKENIZATION_DECISIONING' },
    ],
    default: 'AUTH_STREAM_ACCESS',
    description: 'Type of responder endpoint',
  },
  {
    displayName: 'URL',
    name: 'url',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['responderEndpoint'],
        operation: ['create'],
      },
    },
    default: '',
    description: 'URL where authorization requests will be sent',
  },

  // ----------------------------------
  //         responderEndpoint: get, update, delete, checkHealth
  // ----------------------------------
  {
    displayName: 'Endpoint Token',
    name: 'endpointToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['responderEndpoint'],
        operation: ['get', 'update', 'delete', 'checkHealth'],
      },
    },
    default: '',
    description: 'Unique identifier for the responder endpoint',
  },

  // ----------------------------------
  //         responderEndpoint: update
  // ----------------------------------
  {
    displayName: 'Update Fields',
    name: 'updateFields',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['responderEndpoint'],
        operation: ['update'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'URL',
        name: 'url',
        type: 'string',
        default: '',
        description: 'New URL for the endpoint',
      },
      {
        displayName: 'Disabled',
        name: 'disabled',
        type: 'boolean',
        default: false,
        description: 'Whether the endpoint is disabled',
      },
    ],
  },

  // ----------------------------------
  //         responderEndpoint: list
  // ----------------------------------
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    displayOptions: {
      show: {
        resource: ['responderEndpoint'],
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
        resource: ['responderEndpoint'],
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
        resource: ['responderEndpoint'],
        operation: ['list'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Type',
        name: 'type',
        type: 'options',
        options: [
          { name: 'Auth Stream Access', value: 'AUTH_STREAM_ACCESS' },
          { name: 'Three DS Decisioning', value: 'THREE_DS_DECISIONING' },
          { name: 'Tokenization Decisioning', value: 'TOKENIZATION_DECISIONING' },
        ],
        default: '',
        description: 'Filter by endpoint type',
      },
    ],
  },
];

/**
 * Execute responder endpoint operations
 */
export async function executeResponderEndpoint(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'create': {
      const type = this.getNodeParameter('type', index) as string;
      const url = this.getNodeParameter('url', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.RESPONDER_ENDPOINTS,
        body: { type, url },
        headers: withIdempotency(),
      });
      break;
    }

    case 'get': {
      const endpointToken = this.getNodeParameter('endpointToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.RESPONDER_ENDPOINT,
        pathParams: { token: endpointToken },
      });
      break;
    }

    case 'update': {
      const endpointToken = this.getNodeParameter('endpointToken', index) as string;
      const updateFields = this.getNodeParameter('updateFields', index) as IDataObject;

      const body: IDataObject = {};
      if (updateFields.url) body.url = updateFields.url;
      if (updateFields.disabled !== undefined) body.disabled = updateFields.disabled;

      responseData = await lithicApiRequest(this, {
        method: 'PATCH',
        endpoint: API_PATHS.RESPONDER_ENDPOINT,
        pathParams: { token: endpointToken },
        body,
      });
      break;
    }

    case 'delete': {
      const endpointToken = this.getNodeParameter('endpointToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'DELETE',
        endpoint: API_PATHS.RESPONDER_ENDPOINT,
        pathParams: { token: endpointToken },
      });
      break;
    }

    case 'list': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.type) qs.type = filters.type;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.RESPONDER_ENDPOINTS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.RESPONDER_ENDPOINTS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'checkHealth': {
      const endpointToken = this.getNodeParameter('endpointToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.RESPONDER_ENDPOINT_HEALTH,
        pathParams: { token: endpointToken },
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
