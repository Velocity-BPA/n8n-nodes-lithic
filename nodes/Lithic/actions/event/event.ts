/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, INodeExecutionData, IDataObject, INodeProperties } from 'n8n-workflow';
import { lithicApiRequest, lithicApiRequestAllItems, withIdempotency } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';
import { LITHIC_EVENT_TYPES } from '../../constants/eventTypes';

/**
 * Event Resource
 *
 * Operations for managing Lithic events.
 * Events are records of things that happen in your Lithic account,
 * such as card creations, authorizations, etc.
 */

export const eventOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['event'],
      },
    },
    options: [
      { name: 'Get', value: 'get', description: 'Get an event by token', action: 'Get an event' },
      { name: 'List', value: 'list', description: 'List all events', action: 'List events' },
      { name: 'Get By Token', value: 'getByToken', description: 'Get events associated with a token', action: 'Get events by token' },
      { name: 'Resend', value: 'resend', description: 'Resend an event to all subscriptions', action: 'Resend an event' },
      { name: 'List Subscriptions', value: 'listSubscriptions', description: 'List event subscriptions', action: 'List event subscriptions' },
    ],
    default: 'list',
  },
];

export const eventFields: INodeProperties[] = [
  // ----------------------------------
  //         event: get, resend
  // ----------------------------------
  {
    displayName: 'Event Token',
    name: 'eventToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['event'],
        operation: ['get', 'resend', 'listSubscriptions'],
      },
    },
    default: '',
    description: 'Unique identifier for the event',
  },

  // ----------------------------------
  //         event: getByToken
  // ----------------------------------
  {
    displayName: 'Token Type',
    name: 'tokenType',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['event'],
        operation: ['getByToken'],
      },
    },
    options: [
      { name: 'Card', value: 'card' },
      { name: 'Account', value: 'account' },
      { name: 'Account Holder', value: 'account_holder' },
      { name: 'Transaction', value: 'transaction' },
      { name: 'Payment', value: 'payment' },
      { name: 'Transfer', value: 'transfer' },
      { name: 'Financial Account', value: 'financial_account' },
    ],
    default: 'card',
    description: 'Type of token to get events for',
  },
  {
    displayName: 'Token',
    name: 'relatedToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['event'],
        operation: ['getByToken'],
      },
    },
    default: '',
    description: 'Token to get events for',
  },

  // ----------------------------------
  //         event: list
  // ----------------------------------
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    displayOptions: {
      show: {
        resource: ['event'],
        operation: ['list', 'getByToken'],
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
        resource: ['event'],
        operation: ['list', 'getByToken'],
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
        resource: ['event'],
        operation: ['list', 'getByToken'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Begin Date',
        name: 'begin',
        type: 'dateTime',
        default: '',
        description: 'Filter events created on or after this date',
      },
      {
        displayName: 'End Date',
        name: 'end',
        type: 'dateTime',
        default: '',
        description: 'Filter events created before this date',
      },
      {
        displayName: 'Event Types',
        name: 'eventTypes',
        type: 'multiOptions',
        options: LITHIC_EVENT_TYPES.map((type: string) => ({
          name: type.replace(/_/g, ' ').replace(/\./g, ' - '),
          value: type,
        })),
        default: [],
        description: 'Filter by event types',
      },
      {
        displayName: 'With Content',
        name: 'withContent',
        type: 'boolean',
        default: true,
        description: 'Whether to include event payload content',
      },
    ],
  },
];

/**
 * Execute event operations
 */
export async function executeEvent(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'get': {
      const eventToken = this.getNodeParameter('eventToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.EVENT,
        pathParams: { token: eventToken },
      });
      break;
    }

    case 'list': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;
      const qs: IDataObject = {};

      if (filters.begin) qs.begin = filters.begin;
      if (filters.end) qs.end = filters.end;
      if (filters.eventTypes && (filters.eventTypes as string[]).length > 0) {
        qs.event_types = (filters.eventTypes as string[]).join(',');
      }
      if (filters.withContent !== undefined) qs.with_content = filters.withContent;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.EVENTS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.EVENTS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'getByToken': {
      const tokenType = this.getNodeParameter('tokenType', index) as string;
      const relatedToken = this.getNodeParameter('relatedToken', index) as string;
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const filters = this.getNodeParameter('filters', index) as IDataObject;

      const qs: IDataObject = {
        [`${tokenType}_token`]: relatedToken,
      };

      if (filters.begin) qs.begin = filters.begin;
      if (filters.end) qs.end = filters.end;
      if (filters.eventTypes && (filters.eventTypes as string[]).length > 0) {
        qs.event_types = (filters.eventTypes as string[]).join(',');
      }
      if (filters.withContent !== undefined) qs.with_content = filters.withContent;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.EVENTS,
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.EVENTS,
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'resend': {
      const eventToken = this.getNodeParameter('eventToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.EVENT_RESEND,
        pathParams: { token: eventToken },
        headers: withIdempotency(),
      });
      break;
    }

    case 'listSubscriptions': {
      const eventToken = this.getNodeParameter('eventToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.EVENT_SUBSCRIPTIONS,
        pathParams: { token: eventToken },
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
