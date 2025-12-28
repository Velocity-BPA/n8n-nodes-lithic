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
 * Webhook Resource
 *
 * Operations for managing webhook subscriptions.
 * Webhooks allow you to receive real-time notifications when events occur.
 */

export const webhookOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['webhook'],
      },
    },
    options: [
      { name: 'Create', value: 'create', description: 'Create a new webhook subscription', action: 'Create a webhook' },
      { name: 'Get', value: 'get', description: 'Get a webhook by token', action: 'Get a webhook' },
      { name: 'Update', value: 'update', description: 'Update a webhook', action: 'Update a webhook' },
      { name: 'Delete', value: 'delete', description: 'Delete a webhook', action: 'Delete a webhook' },
      { name: 'List', value: 'list', description: 'List all webhooks', action: 'List webhooks' },
      { name: 'Rotate Secret', value: 'rotateSecret', description: 'Rotate webhook secret', action: 'Rotate webhook secret' },
      { name: 'Send Simulated Event', value: 'sendSimulated', description: 'Send a simulated event to the webhook', action: 'Send simulated event' },
      { name: 'Get Webhook Events', value: 'getEvents', description: 'Get events delivered to a webhook', action: 'Get webhook events' },
      { name: 'Recover', value: 'recover', description: 'Recover failed webhook deliveries', action: 'Recover webhook' },
      { name: 'Replay Missing Events', value: 'replayMissing', description: 'Replay missing events', action: 'Replay missing events' },
    ],
    default: 'list',
  },
];

export const webhookFields: INodeProperties[] = [
  // ----------------------------------
  //         webhook: create
  // ----------------------------------
  {
    displayName: 'URL',
    name: 'url',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['create'],
      },
    },
    default: '',
    description: 'URL to send webhook events to',
  },
  {
    displayName: 'Description',
    name: 'description',
    type: 'string',
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['create'],
      },
    },
    default: '',
    description: 'Description of the webhook',
  },
  {
    displayName: 'Event Types',
    name: 'eventTypes',
    type: 'multiOptions',
    required: true,
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['create'],
      },
    },
    options: LITHIC_EVENT_TYPES.map((type: string) => ({
      name: type.replace(/_/g, ' ').replace(/\./g, ' - '),
      value: type,
    })),
    default: [],
    description: 'Event types to subscribe to',
  },

  // ----------------------------------
  //         webhook: get, update, delete, rotateSecret, getEvents, recover, replayMissing
  // ----------------------------------
  {
    displayName: 'Webhook Token',
    name: 'webhookToken',
    type: 'string',
    required: true,
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['get', 'update', 'delete', 'rotateSecret', 'sendSimulated', 'getEvents', 'recover', 'replayMissing'],
      },
    },
    default: '',
    description: 'Unique identifier for the webhook',
  },

  // ----------------------------------
  //         webhook: update
  // ----------------------------------
  {
    displayName: 'Update Fields',
    name: 'updateFields',
    type: 'collection',
    placeholder: 'Add Field',
    displayOptions: {
      show: {
        resource: ['webhook'],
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
        description: 'New URL for the webhook',
      },
      {
        displayName: 'Description',
        name: 'description',
        type: 'string',
        default: '',
        description: 'New description for the webhook',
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
        description: 'New event types to subscribe to',
      },
      {
        displayName: 'Disabled',
        name: 'disabled',
        type: 'boolean',
        default: false,
        description: 'Whether the webhook is disabled',
      },
    ],
  },

  // ----------------------------------
  //         webhook: list
  // ----------------------------------
  {
    displayName: 'Return All',
    name: 'returnAll',
    type: 'boolean',
    default: false,
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['list', 'getEvents'],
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
        resource: ['webhook'],
        operation: ['list', 'getEvents'],
        returnAll: [false],
      },
    },
    description: 'Max number of results to return',
  },

  // ----------------------------------
  //         webhook: sendSimulated
  // ----------------------------------
  {
    displayName: 'Event Type',
    name: 'eventType',
    type: 'options',
    required: true,
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['sendSimulated'],
      },
    },
    options: LITHIC_EVENT_TYPES.map((type: string) => ({
      name: type.replace(/_/g, ' ').replace(/\./g, ' - '),
      value: type,
    })),
    default: '',
    description: 'Event type to simulate',
  },

  // ----------------------------------
  //         webhook: recover, replayMissing
  // ----------------------------------
  {
    displayName: 'Begin Date',
    name: 'beginDate',
    type: 'dateTime',
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['recover', 'replayMissing'],
      },
    },
    default: '',
    description: 'Start date for events to recover/replay',
  },
  {
    displayName: 'End Date',
    name: 'endDate',
    type: 'dateTime',
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['recover', 'replayMissing'],
      },
    },
    default: '',
    description: 'End date for events to recover/replay',
  },

  // ----------------------------------
  //         webhook: getEvents filters
  // ----------------------------------
  {
    displayName: 'Event Filters',
    name: 'eventFilters',
    type: 'collection',
    placeholder: 'Add Filter',
    displayOptions: {
      show: {
        resource: ['webhook'],
        operation: ['getEvents'],
      },
    },
    default: {},
    options: [
      {
        displayName: 'Begin Date',
        name: 'begin',
        type: 'dateTime',
        default: '',
        description: 'Filter events after this date',
      },
      {
        displayName: 'End Date',
        name: 'end',
        type: 'dateTime',
        default: '',
        description: 'Filter events before this date',
      },
      {
        displayName: 'Status',
        name: 'status',
        type: 'options',
        options: [
          { name: 'Pending', value: 'PENDING' },
          { name: 'Sending', value: 'SENDING' },
          { name: 'Sent', value: 'SENT' },
          { name: 'Failed', value: 'FAILED' },
        ],
        default: '',
        description: 'Filter by delivery status',
      },
    ],
  },
];

/**
 * Execute webhook operations
 */
export async function executeWebhook(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'create': {
      const url = this.getNodeParameter('url', index) as string;
      const description = this.getNodeParameter('description', index, '') as string;
      const eventTypes = this.getNodeParameter('eventTypes', index) as string[];

      const body: IDataObject = {
        url,
        event_types: eventTypes,
      };

      if (description) {
        body.description = description;
      }

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.WEBHOOKS,
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'get': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.WEBHOOK,
        pathParams: { token: webhookToken },
      });
      break;
    }

    case 'update': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      const updateFields = this.getNodeParameter('updateFields', index) as IDataObject;

      const body: IDataObject = {};
      if (updateFields.url) body.url = updateFields.url;
      if (updateFields.description) body.description = updateFields.description;
      if (updateFields.eventTypes) body.event_types = updateFields.eventTypes;
      if (updateFields.disabled !== undefined) body.disabled = updateFields.disabled;

      responseData = await lithicApiRequest(this, {
        method: 'PATCH',
        endpoint: API_PATHS.WEBHOOK,
        pathParams: { token: webhookToken },
        body,
      });
      break;
    }

    case 'delete': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'DELETE',
        endpoint: API_PATHS.WEBHOOK,
        pathParams: { token: webhookToken },
      });
      break;
    }

    case 'list': {
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.WEBHOOKS,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.WEBHOOKS,
          qs: { page_size: limit },
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'rotateSecret': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.WEBHOOK_ROTATE,
        pathParams: { token: webhookToken },
        headers: withIdempotency(),
      });
      break;
    }

    case 'sendSimulated': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      const eventType = this.getNodeParameter('eventType', index) as string;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.WEBHOOK_SIMULATE,
        pathParams: { token: webhookToken },
        body: { event_type: eventType },
        headers: withIdempotency(),
      });
      break;
    }

    case 'getEvents': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      const returnAll = this.getNodeParameter('returnAll', index) as boolean;
      const eventFilters = this.getNodeParameter('eventFilters', index, {}) as IDataObject;

      const qs: IDataObject = {};
      if (eventFilters.begin) qs.begin = eventFilters.begin;
      if (eventFilters.end) qs.end = eventFilters.end;
      if (eventFilters.status) qs.status = eventFilters.status;

      if (returnAll) {
        responseData = await lithicApiRequestAllItems<IDataObject>(this, {
          method: 'GET',
          endpoint: API_PATHS.WEBHOOK_EVENTS,
          pathParams: { token: webhookToken },
          qs,
        });
      } else {
        const limit = this.getNodeParameter('limit', index) as number;
        qs.page_size = limit;
        const response = await lithicApiRequest(this, {
          method: 'GET',
          endpoint: API_PATHS.WEBHOOK_EVENTS,
          pathParams: { token: webhookToken },
          qs,
        });
        responseData = (response.data as IDataObject[]) || [];
      }
      break;
    }

    case 'recover': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      const beginDate = this.getNodeParameter('beginDate', index, '') as string;
      const endDate = this.getNodeParameter('endDate', index, '') as string;

      const body: IDataObject = {};
      if (beginDate) body.begin = beginDate;
      if (endDate) body.end = endDate;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.WEBHOOK_RECOVER,
        pathParams: { token: webhookToken },
        body,
        headers: withIdempotency(),
      });
      break;
    }

    case 'replayMissing': {
      const webhookToken = this.getNodeParameter('webhookToken', index) as string;
      const beginDate = this.getNodeParameter('beginDate', index, '') as string;
      const endDate = this.getNodeParameter('endDate', index, '') as string;

      const body: IDataObject = {};
      if (beginDate) body.begin = beginDate;
      if (endDate) body.end = endDate;

      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.WEBHOOK_REPLAY,
        pathParams: { token: webhookToken },
        body,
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
