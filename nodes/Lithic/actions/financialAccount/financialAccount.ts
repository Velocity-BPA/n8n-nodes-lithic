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

export const financialAccountOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['financialAccount'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new financial account',
				action: 'Create a financial account',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a financial account by token',
				action: 'Get a financial account',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all financial accounts',
				action: 'List financial accounts',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update a financial account',
				action: 'Update a financial account',
			},
			{
				name: 'Get Balance',
				value: 'getBalance',
				description: 'Get the balance for a financial account',
				action: 'Get financial account balance',
			},
			{
				name: 'Get Statements',
				value: 'getStatements',
				description: 'Get statements for a financial account',
				action: 'Get financial account statements',
			},
		],
		default: 'list',
	},
];

export const financialAccountFields: INodeProperties[] = [
	// ----------------------------------
	//         financialAccount: create
	// ----------------------------------
	{
		displayName: 'Nickname',
		name: 'nickname',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['financialAccount'],
				operation: ['create'],
			},
		},
		description: 'Nickname for the financial account',
	},
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		required: true,
		options: [
			{ name: 'Issuing', value: 'ISSUING' },
			{ name: 'Operating', value: 'OPERATING' },
			{ name: 'Reserve', value: 'RESERVE' },
		],
		default: 'ISSUING',
		displayOptions: {
			show: {
				resource: ['financialAccount'],
				operation: ['create'],
			},
		},
		description: 'Type of financial account',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['financialAccount'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Account Token',
				name: 'account_token',
				type: 'string',
				default: '',
				description: 'Account token to associate with the financial account',
			},
			{
				displayName: 'Is for Benefit Of',
				name: 'is_for_benefit_of',
				type: 'boolean',
				default: false,
				description: 'Whether this account is an FBO (for benefit of) account',
			},
		],
	},

	// ----------------------------------
	//         financialAccount: get, update, getBalance, getStatements
	// ----------------------------------
	{
		displayName: 'Financial Account Token',
		name: 'financialAccountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['financialAccount'],
				operation: ['get', 'update', 'getBalance', 'getStatements'],
			},
		},
		description: 'The unique token identifying the financial account',
	},

	// ----------------------------------
	//         financialAccount: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['financialAccount'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Nickname',
				name: 'nickname',
				type: 'string',
				default: '',
				description: 'New nickname for the financial account',
			},
		],
	},

	// ----------------------------------
	//         financialAccount: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['financialAccount'],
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
				resource: ['financialAccount'],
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
				resource: ['financialAccount'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Account Token',
				name: 'account_token',
				type: 'string',
				default: '',
				description: 'Filter by account token',
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				options: [
					{ name: 'Issuing', value: 'ISSUING' },
					{ name: 'Operating', value: 'OPERATING' },
					{ name: 'Reserve', value: 'RESERVE' },
				],
				default: 'ISSUING',
				description: 'Filter by financial account type',
			},
		],
	},

	// ----------------------------------
	//         financialAccount: getStatements
	// ----------------------------------
	{
		displayName: 'Statements Options',
		name: 'statementsOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['financialAccount'],
				operation: ['getStatements'],
			},
		},
		options: [
			{
				displayName: 'Begin Date',
				name: 'begin',
				type: 'dateTime',
				default: '',
				description: 'Filter statements from this date',
			},
			{
				displayName: 'End Date',
				name: 'end',
				type: 'dateTime',
				default: '',
				description: 'Filter statements until this date',
			},
		],
	},
];

export async function executeFinancialAccount(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const nickname = this.getNodeParameter('nickname', i) as string;
		const type = this.getNodeParameter('type', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			nickname,
			type,
		};

		if (additionalOptions.account_token) body.account_token = additionalOptions.account_token;
		if (additionalOptions.is_for_benefit_of !== undefined) {
			body.is_for_benefit_of = additionalOptions.is_for_benefit_of;
		}

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.FINANCIAL_ACCOUNTS,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.FINANCIAL_ACCOUNTS}/${financialAccountToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.account_token) qs.account_token = filters.account_token;
		if (filters.type) qs.type = filters.type;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.FINANCIAL_ACCOUNTS,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.FINANCIAL_ACCOUNTS,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'update') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		const updateFields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

		const body: IDataObject = {};
		if (updateFields.nickname) body.nickname = updateFields.nickname;

		responseData = await lithicApiRequest(
			this,
			'PATCH',
			`${API_PATHS.FINANCIAL_ACCOUNTS}/${financialAccountToken}`,
			body,
		);
	}

	if (operation === 'getBalance') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.FINANCIAL_ACCOUNTS}/${financialAccountToken}/balances`,
		);
	}

	if (operation === 'getStatements') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		const statementsOptions = this.getNodeParameter('statementsOptions', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (statementsOptions.begin) qs.begin = statementsOptions.begin;
		if (statementsOptions.end) qs.end = statementsOptions.end;

		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.FINANCIAL_ACCOUNTS}/${financialAccountToken}/statements`,
			{},
			qs,
		);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
