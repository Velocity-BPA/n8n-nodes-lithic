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

import { lithicApiRequest, lithicApiRequestAllItems } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';

export const balanceOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['balance'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get balance for a financial account',
				action: 'Get a balance',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all balances',
				action: 'List balances',
			},
			{
				name: 'Get By Financial Account',
				value: 'getByFinancialAccount',
				description: 'Get balance by financial account token',
				action: 'Get balance by financial account',
			},
			{
				name: 'Get Settlement Details',
				value: 'getSettlementDetails',
				description: 'Get settlement details',
				action: 'Get settlement details',
			},
		],
		default: 'list',
	},
];

export const balanceFields: INodeProperties[] = [
	// ----------------------------------
	//         balance: get
	// ----------------------------------
	{
		displayName: 'Balance Token',
		name: 'balanceToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['balance'],
				operation: ['get'],
			},
		},
		description: 'The unique token identifying the balance',
	},

	// ----------------------------------
	//         balance: getByFinancialAccount
	// ----------------------------------
	{
		displayName: 'Financial Account Token',
		name: 'financialAccountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['balance'],
				operation: ['getByFinancialAccount', 'getSettlementDetails'],
			},
		},
		description: 'The financial account token to get balance for',
	},

	// ----------------------------------
	//         balance: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['balance'],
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
				resource: ['balance'],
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
				resource: ['balance'],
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
				displayName: 'Balance Date',
				name: 'balance_date',
				type: 'dateTime',
				default: '',
				description: 'Date for which to get balance',
			},
			{
				displayName: 'Financial Account Type',
				name: 'financial_account_type',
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
	//         balance: getSettlementDetails
	// ----------------------------------
	{
		displayName: 'Report Date',
		name: 'reportDate',
		type: 'dateTime',
		default: '',
		displayOptions: {
			show: {
				resource: ['balance'],
				operation: ['getSettlementDetails'],
			},
		},
		description: 'Date for the settlement report',
	},
];

export async function executeBalance(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'get') {
		const balanceToken = this.getNodeParameter('balanceToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.BALANCES}/${balanceToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.account_token) qs.account_token = filters.account_token;
		if (filters.balance_date) qs.balance_date = filters.balance_date;
		if (filters.financial_account_type) qs.financial_account_type = filters.financial_account_type;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.BALANCES,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.BALANCES,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'getByFinancialAccount') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.FINANCIAL_ACCOUNTS}/${financialAccountToken}/balances`,
		);
	}

	if (operation === 'getSettlementDetails') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		const reportDate = this.getNodeParameter('reportDate', i, '') as string;

		const qs: IDataObject = {};
		if (reportDate) qs.report_date = reportDate;

		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.FINANCIAL_ACCOUNTS}/${financialAccountToken}/statements/settlement`,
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
