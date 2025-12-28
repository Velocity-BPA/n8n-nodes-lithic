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

export const transferOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['transfer'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new transfer',
				action: 'Create a transfer',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a transfer by token',
				action: 'Get a transfer',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all transfers',
				action: 'List transfers',
			},
		],
		default: 'list',
	},
];

export const transferFields: INodeProperties[] = [
	// ----------------------------------
	//         transfer: create
	// ----------------------------------
	{
		displayName: 'From Financial Account Token',
		name: 'fromToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transfer'],
				operation: ['create'],
			},
		},
		description: 'Token of the financial account to transfer from',
	},
	{
		displayName: 'To Financial Account Token',
		name: 'toToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transfer'],
				operation: ['create'],
			},
		},
		description: 'Token of the financial account to transfer to',
	},
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['transfer'],
				operation: ['create'],
			},
		},
		description: 'Amount to transfer in cents',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['transfer'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Memo',
				name: 'memo',
				type: 'string',
				default: '',
				description: 'Optional memo for the transfer',
			},
			{
				displayName: 'Token',
				name: 'token',
				type: 'string',
				default: '',
				description: 'Optional custom token for the transfer',
			},
		],
	},

	// ----------------------------------
	//         transfer: get
	// ----------------------------------
	{
		displayName: 'Transfer Token',
		name: 'transferToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transfer'],
				operation: ['get'],
			},
		},
		description: 'The unique token identifying the transfer',
	},

	// ----------------------------------
	//         transfer: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['transfer'],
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
				resource: ['transfer'],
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
				resource: ['transfer'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Financial Account Token',
				name: 'financial_account_token',
				type: 'string',
				default: '',
				description: 'Filter by financial account token',
			},
			{
				displayName: 'Begin Date',
				name: 'begin',
				type: 'dateTime',
				default: '',
				description: 'Filter transfers created on or after this date',
			},
			{
				displayName: 'End Date',
				name: 'end',
				type: 'dateTime',
				default: '',
				description: 'Filter transfers created before this date',
			},
		],
	},
];

export async function executeTransfer(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const fromToken = this.getNodeParameter('fromToken', i) as string;
		const toToken = this.getNodeParameter('toToken', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			from: fromToken,
			to: toToken,
			amount,
		};

		if (additionalOptions.memo) body.memo = additionalOptions.memo;
		if (additionalOptions.token) body.token = additionalOptions.token;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.TRANSFERS,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const transferToken = this.getNodeParameter('transferToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.TRANSFERS}/${transferToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.financial_account_token) qs.financial_account_token = filters.financial_account_token;
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.TRANSFERS,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.TRANSFERS,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
