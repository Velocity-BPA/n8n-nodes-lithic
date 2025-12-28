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

export const paymentOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['payment'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new payment',
				action: 'Create a payment',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a payment by token',
				action: 'Get a payment',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all payments',
				action: 'List payments',
			},
			{
				name: 'Retry',
				value: 'retry',
				description: 'Retry a failed payment',
				action: 'Retry a payment',
			},
			{
				name: 'Simulate Release',
				value: 'simulateRelease',
				description: 'Simulate payment release (sandbox only)',
				action: 'Simulate payment release',
			},
			{
				name: 'Simulate Return',
				value: 'simulateReturn',
				description: 'Simulate payment return (sandbox only)',
				action: 'Simulate payment return',
			},
		],
		default: 'list',
	},
];

export const paymentFields: INodeProperties[] = [
	// ----------------------------------
	//         payment: create
	// ----------------------------------
	{
		displayName: 'Financial Account Token',
		name: 'financialAccountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['create'],
			},
		},
		description: 'The financial account to create the payment from',
	},
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['create'],
			},
		},
		description: 'Amount in cents',
	},
	{
		displayName: 'External Bank Account Token',
		name: 'externalBankAccountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['create'],
			},
		},
		description: 'The external bank account token for the payment',
	},
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		required: true,
		options: [
			{ name: 'Collection', value: 'COLLECTION' },
			{ name: 'Payment', value: 'PAYMENT' },
		],
		default: 'PAYMENT',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['create'],
			},
		},
		description: 'Payment type: COLLECTION (pull funds) or PAYMENT (push funds)',
	},
	{
		displayName: 'Method',
		name: 'method',
		type: 'options',
		required: true,
		options: [
			{ name: 'ACH Next Day', value: 'ACH_NEXT_DAY' },
			{ name: 'ACH Same Day', value: 'ACH_SAME_DAY' },
		],
		default: 'ACH_NEXT_DAY',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['create'],
			},
		},
		description: 'Payment method/speed',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Memo',
				name: 'memo',
				type: 'string',
				default: '',
				description: 'Optional memo for the payment',
			},
			{
				displayName: 'User Defined ID',
				name: 'user_defined_id',
				type: 'string',
				default: '',
				description: 'Custom identifier for the payment',
			},
		],
	},

	// ----------------------------------
	//         payment: get
	// ----------------------------------
	{
		displayName: 'Payment Token',
		name: 'paymentToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['get', 'retry'],
			},
		},
		description: 'The unique token identifying the payment',
	},

	// ----------------------------------
	//         payment: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['payment'],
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
				resource: ['payment'],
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
				resource: ['payment'],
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
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Pending', value: 'PENDING' },
					{ name: 'Processing', value: 'PROCESSING' },
					{ name: 'Settled', value: 'SETTLED' },
					{ name: 'Declined', value: 'DECLINED' },
					{ name: 'Returned', value: 'RETURNED' },
				],
				default: 'PENDING',
				description: 'Filter by payment status',
			},
			{
				displayName: 'Begin Date',
				name: 'begin',
				type: 'dateTime',
				default: '',
				description: 'Filter payments created on or after this date',
			},
			{
				displayName: 'End Date',
				name: 'end',
				type: 'dateTime',
				default: '',
				description: 'Filter payments created before this date',
			},
		],
	},

	// ----------------------------------
	//         payment: simulate
	// ----------------------------------
	{
		displayName: 'Payment Token',
		name: 'paymentToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['simulateRelease', 'simulateReturn'],
			},
		},
		description: 'The payment token to simulate',
	},
	{
		displayName: 'Return Reason',
		name: 'returnReason',
		type: 'options',
		options: [
			{ name: 'Insufficient Funds', value: 'INSUFFICIENT_FUNDS' },
			{ name: 'Account Closed', value: 'ACCOUNT_CLOSED' },
			{ name: 'Invalid Account', value: 'INVALID_ACCOUNT' },
			{ name: 'Unauthorized', value: 'UNAUTHORIZED' },
			{ name: 'Other', value: 'OTHER' },
		],
		default: 'INSUFFICIENT_FUNDS',
		displayOptions: {
			show: {
				resource: ['payment'],
				operation: ['simulateReturn'],
			},
		},
		description: 'Reason for the simulated return',
	},
];

export async function executePayment(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const financialAccountToken = this.getNodeParameter('financialAccountToken', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		const type = this.getNodeParameter('type', i) as string;
		const method = this.getNodeParameter('method', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			financial_account_token: financialAccountToken,
			amount,
			external_bank_account_token: externalBankAccountToken,
			type,
			method,
		};

		if (additionalOptions.memo) body.memo = additionalOptions.memo;
		if (additionalOptions.user_defined_id) body.user_defined_id = additionalOptions.user_defined_id;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.PAYMENTS,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const paymentToken = this.getNodeParameter('paymentToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.PAYMENTS}/${paymentToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.financial_account_token) qs.financial_account_token = filters.financial_account_token;
		if (filters.status) qs.status = filters.status;
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.PAYMENTS,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.PAYMENTS,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'retry') {
		const paymentToken = this.getNodeParameter('paymentToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.PAYMENTS}/${paymentToken}/retry`,
		);
	}

	if (operation === 'simulateRelease') {
		const paymentToken = this.getNodeParameter('paymentToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.SIMULATE_PAYMENT_RELEASE,
			{ payment_token: paymentToken },
		);
	}

	if (operation === 'simulateReturn') {
		const paymentToken = this.getNodeParameter('paymentToken', i) as string;
		const returnReason = this.getNodeParameter('returnReason', i) as string;
		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.SIMULATE_PAYMENT_RETURN,
			{
				payment_token: paymentToken,
				return_reason_code: returnReason,
			},
		);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
