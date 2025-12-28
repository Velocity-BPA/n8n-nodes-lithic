/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import type {
	INodeProperties,
	IExecuteFunctions,
	IDataObject,
	INodeExecutionData,
} from 'n8n-workflow';

import { lithicApiRequest, lithicApiRequestAllItems, generateIdempotencyKey } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';

export const velocityLimitOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new velocity limit',
				action: 'Create a velocity limit',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a velocity limit by token',
				action: 'Get a velocity limit',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update a velocity limit',
				action: 'Update a velocity limit',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a velocity limit',
				action: 'Delete a velocity limit',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all velocity limits',
				action: 'List velocity limits',
			},
		],
		default: 'list',
	},
];

export const velocityLimitFields: INodeProperties[] = [
	// ----------------------------------
	//         velocityLimit: create
	// ----------------------------------
	{
		displayName: 'Scope',
		name: 'scope',
		type: 'options',
		required: true,
		options: [
			{ name: 'Card', value: 'CARD' },
			{ name: 'Account', value: 'ACCOUNT' },
		],
		default: 'CARD',
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['create'],
			},
		},
		description: 'Scope of the velocity limit',
	},
	{
		displayName: 'Period',
		name: 'period',
		type: 'options',
		required: true,
		options: [
			{ name: 'Day', value: 'DAY' },
			{ name: 'Month', value: 'MONTH' },
			{ name: 'Transaction', value: 'TRANSACTION' },
			{ name: 'Lifetime', value: 'LIFETIME' },
		],
		default: 'DAY',
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['create'],
			},
		},
		description: 'Time period for the limit',
	},
	{
		displayName: 'Limit Amount',
		name: 'limitAmount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['create'],
			},
		},
		description: 'Maximum amount in cents for the period',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Limit Count',
				name: 'limit_count',
				type: 'number',
				default: 0,
				description: 'Maximum number of transactions for the period',
			},
			{
				displayName: 'Card Token',
				name: 'card_token',
				type: 'string',
				default: '',
				description: 'Card token to apply the limit to (for card-scoped limits)',
			},
			{
				displayName: 'Account Token',
				name: 'account_token',
				type: 'string',
				default: '',
				description: 'Account token to apply the limit to (for account-scoped limits)',
			},
			{
				displayName: 'Filters (JSON)',
				name: 'filters',
				type: 'json',
				default: '{}',
				description: 'JSON object with filter conditions (MCC codes, merchant countries, etc.)',
			},
		],
	},

	// ----------------------------------
	//         velocityLimit: get, update, delete
	// ----------------------------------
	{
		displayName: 'Velocity Limit Token',
		name: 'velocityLimitToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['get', 'update', 'delete'],
			},
		},
		description: 'The unique token identifying the velocity limit',
	},

	// ----------------------------------
	//         velocityLimit: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Limit Amount',
				name: 'limit_amount',
				type: 'number',
				default: 0,
				description: 'New maximum amount in cents',
			},
			{
				displayName: 'Limit Count',
				name: 'limit_count',
				type: 'number',
				default: 0,
				description: 'New maximum transaction count',
			},
			{
				displayName: 'State',
				name: 'state',
				type: 'options',
				options: [
					{ name: 'Active', value: 'ACTIVE' },
					{ name: 'Inactive', value: 'INACTIVE' },
				],
				default: 'ACTIVE',
				description: 'New state for the velocity limit',
			},
		],
	},

	// ----------------------------------
	//         velocityLimit: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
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
				resource: ['velocityLimit'],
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
		default: {},
		displayOptions: {
			show: {
				resource: ['velocityLimit'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Card Token',
				name: 'card_token',
				type: 'string',
				default: '',
				description: 'Filter by card token',
			},
			{
				displayName: 'Account Token',
				name: 'account_token',
				type: 'string',
				default: '',
				description: 'Filter by account token',
			},
		],
	},
];

export async function executeVelocityLimit(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const scope = this.getNodeParameter('scope', i) as string;
		const period = this.getNodeParameter('period', i) as string;
		const limitAmount = this.getNodeParameter('limitAmount', i) as number;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			scope,
			period,
			limit_amount: limitAmount,
		};

		if (additionalOptions.limit_count) body.limit_count = additionalOptions.limit_count;
		if (additionalOptions.card_token) body.card_token = additionalOptions.card_token;
		if (additionalOptions.account_token) body.account_token = additionalOptions.account_token;
		if (additionalOptions.filters) {
			body.filters = JSON.parse(additionalOptions.filters as string);
		}

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.AUTH_RULES,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const velocityLimitToken = this.getNodeParameter('velocityLimitToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.AUTH_RULES}/${velocityLimitToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.card_token) qs.card_token = filters.card_token;
		if (filters.account_token) qs.account_token = filters.account_token;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.AUTH_RULES,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.AUTH_RULES,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'update') {
		const velocityLimitToken = this.getNodeParameter('velocityLimitToken', i) as string;
		const updateFields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

		const body: IDataObject = {};
		if (updateFields.limit_amount !== undefined) body.limit_amount = updateFields.limit_amount;
		if (updateFields.limit_count !== undefined) body.limit_count = updateFields.limit_count;
		if (updateFields.state) body.state = updateFields.state;

		responseData = await lithicApiRequest(
			this,
			'PATCH',
			`${API_PATHS.AUTH_RULES}/${velocityLimitToken}`,
			body,
		);
	}

	if (operation === 'delete') {
		const velocityLimitToken = this.getNodeParameter('velocityLimitToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'DELETE',
			`${API_PATHS.AUTH_RULES}/${velocityLimitToken}`,
		);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
