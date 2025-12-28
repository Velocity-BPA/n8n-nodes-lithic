/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import type { INodeProperties, IExecuteFunctions, IDataObject, INodeExecutionData } from 'n8n-workflow';
import { lithicApiRequest, lithicApiRequestAllItems } from '../../transport/lithicClient';
import { simulateAuthorization, simulateAuthorizationAdvice, simulateClearing, simulateReturn, simulateVoid } from '../../transport/simulationClient';

export const transactionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['transaction'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get a transaction by token',
				action: 'Get a transaction',
			},
			{
				name: 'Get Many',
				value: 'getMany',
				description: 'List all transactions',
				action: 'Get many transactions',
			},
			{
				name: 'Get by Card',
				value: 'getByCard',
				description: 'Get transactions for a specific card',
				action: 'Get transactions by card',
			},
			{
				name: 'Get by Account',
				value: 'getByAccount',
				description: 'Get transactions for a specific account',
				action: 'Get transactions by account',
			},
			{
				name: 'Search',
				value: 'search',
				description: 'Search transactions with filters',
				action: 'Search transactions',
			},
			{
				name: 'Get Enhanced Data',
				value: 'getEnhancedData',
				description: 'Get enhanced commercial data for a transaction',
				action: 'Get enhanced commercial data',
			},
			{
				name: 'Simulate Authorization',
				value: 'simulateAuthorization',
				description: 'Simulate an authorization (sandbox only)',
				action: 'Simulate authorization',
			},
			{
				name: 'Simulate Authorization Advice',
				value: 'simulateAuthorizationAdvice',
				description: 'Simulate an authorization advice (sandbox only)',
				action: 'Simulate authorization advice',
			},
			{
				name: 'Simulate Clearing',
				value: 'simulateClearing',
				description: 'Simulate clearing for a transaction (sandbox only)',
				action: 'Simulate clearing',
			},
			{
				name: 'Simulate Return',
				value: 'simulateReturn',
				description: 'Simulate a return (sandbox only)',
				action: 'Simulate return',
			},
			{
				name: 'Simulate Void',
				value: 'simulateVoid',
				description: 'Simulate voiding a transaction (sandbox only)',
				action: 'Simulate void',
			},
		],
		default: 'getMany',
	},
];

export const transactionFields: INodeProperties[] = [
	// ----------------------------------
	//         transaction: get
	// ----------------------------------
	{
		displayName: 'Transaction Token',
		name: 'transactionToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['get', 'getEnhancedData'],
			},
		},
		description: 'Unique identifier for the transaction',
	},

	// ----------------------------------
	//         transaction: getByCard
	// ----------------------------------
	{
		displayName: 'Card Token',
		name: 'cardToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['getByCard'],
			},
		},
		description: 'Card token to get transactions for',
	},

	// ----------------------------------
	//         transaction: getByAccount
	// ----------------------------------
	{
		displayName: 'Account Token',
		name: 'accountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['getByAccount'],
			},
		},
		description: 'Account token to get transactions for',
	},

	// ----------------------------------
	//         transaction: getMany/getByCard/getByAccount
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['getMany', 'getByCard', 'getByAccount', 'search'],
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
				resource: ['transaction'],
				operation: ['getMany', 'getByCard', 'getByAccount', 'search'],
				returnAll: [false],
			},
		},
		typeOptions: {
			minValue: 1,
			maxValue: 100,
		},
		default: 50,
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
				resource: ['transaction'],
				operation: ['getMany', 'getByCard', 'getByAccount', 'search'],
			},
		},
		options: [
			{
				displayName: 'Start Date',
				name: 'begin',
				type: 'dateTime',
				default: '',
				description: 'Filter transactions after this date',
			},
			{
				displayName: 'End Date',
				name: 'end',
				type: 'dateTime',
				default: '',
				description: 'Filter transactions before this date',
			},
			{
				displayName: 'Transaction Result',
				name: 'result',
				type: 'options',
				options: [
					{ name: 'Approved', value: 'APPROVED' },
					{ name: 'Declined', value: 'DECLINED' },
				],
				default: 'APPROVED',
				description: 'Filter by transaction result',
			},
			{
				displayName: 'Transaction Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Pending', value: 'PENDING' },
					{ name: 'Settled', value: 'SETTLED' },
					{ name: 'Declined', value: 'DECLINED' },
					{ name: 'Expired', value: 'EXPIRED' },
					{ name: 'Voided', value: 'VOIDED' },
				],
				default: 'PENDING',
				description: 'Filter by transaction status',
			},
		],
	},

	// ----------------------------------
	//         transaction: search
	// ----------------------------------
	{
		displayName: 'Search Filters',
		name: 'searchFilters',
		type: 'collection',
		placeholder: 'Add Search Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['search'],
			},
		},
		options: [
			{
				displayName: 'Card Token',
				name: 'cardToken',
				type: 'string',
				default: '',
				description: 'Filter by card token',
			},
			{
				displayName: 'Account Token',
				name: 'accountToken',
				type: 'string',
				default: '',
				description: 'Filter by account token',
			},
			{
				displayName: 'Min Amount',
				name: 'minAmount',
				type: 'number',
				default: 0,
				description: 'Minimum amount in cents',
			},
			{
				displayName: 'Max Amount',
				name: 'maxAmount',
				type: 'number',
				default: 0,
				description: 'Maximum amount in cents',
			},
			{
				displayName: 'MCC',
				name: 'mcc',
				type: 'string',
				default: '',
				description: 'Merchant Category Code',
			},
			{
				displayName: 'Merchant Acceptor ID',
				name: 'merchantAcceptorId',
				type: 'string',
				default: '',
				description: 'Filter by merchant acceptor ID',
			},
		],
	},

	// ----------------------------------
	//         transaction: simulateAuthorization
	// ----------------------------------
	{
		displayName: 'PAN',
		name: 'pan',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateAuthorization'],
			},
		},
		description: 'Card PAN (16-digit number)',
	},
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateAuthorization', 'simulateReturn'],
			},
		},
		description: 'Amount in cents (e.g., 1000 = $10.00)',
	},
	{
		displayName: 'Descriptor',
		name: 'descriptor',
		type: 'string',
		required: true,
		default: 'SIMULATED MERCHANT',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateAuthorization'],
			},
		},
		description: 'Merchant descriptor',
	},
	{
		displayName: 'Simulation Options',
		name: 'simulationOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateAuthorization'],
			},
		},
		options: [
			{
				displayName: 'MCC',
				name: 'mcc',
				type: 'string',
				default: '5411',
				description: 'Merchant Category Code',
			},
			{
				displayName: 'Merchant Acceptor ID',
				name: 'merchantAcceptorId',
				type: 'string',
				default: '',
				description: 'Unique merchant identifier',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Authorization', value: 'AUTHORIZATION' },
					{ name: 'Financial Authorization', value: 'FINANCIAL_AUTHORIZATION' },
					{ name: 'Balance Inquiry', value: 'BALANCE_INQUIRY' },
				],
				default: 'AUTHORIZATION',
				description: 'Type of authorization',
			},
			{
				displayName: 'Partial Approval Capable',
				name: 'partialApprovalCapable',
				type: 'boolean',
				default: false,
				description: 'Whether merchant can accept partial approvals',
			},
		],
	},

	// ----------------------------------
	//         transaction: simulateAuthorizationAdvice
	// ----------------------------------
	{
		displayName: 'Transaction Token',
		name: 'adviceTransactionToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateAuthorizationAdvice'],
			},
		},
		description: 'Token of the authorization to advise',
	},
	{
		displayName: 'Advice Amount',
		name: 'adviceAmount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateAuthorizationAdvice'],
			},
		},
		description: 'New amount in cents (can be higher or lower)',
	},

	// ----------------------------------
	//         transaction: simulateClearing
	// ----------------------------------
	{
		displayName: 'Transaction Token',
		name: 'clearingTransactionToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateClearing'],
			},
		},
		description: 'Token of the authorization to clear',
	},
	{
		displayName: 'Clearing Options',
		name: 'clearingOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateClearing'],
			},
		},
		options: [
			{
				displayName: 'Amount',
				name: 'amount',
				type: 'number',
				default: 0,
				description: 'Clearing amount in cents (defaults to authorization amount)',
			},
		],
	},

	// ----------------------------------
	//         transaction: simulateReturn
	// ----------------------------------
	{
		displayName: 'Return PAN',
		name: 'returnPan',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateReturn'],
			},
		},
		description: 'Card PAN for the return',
	},
	{
		displayName: 'Return Descriptor',
		name: 'returnDescriptor',
		type: 'string',
		required: true,
		default: 'REFUND - SIMULATED',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateReturn'],
			},
		},
		description: 'Merchant descriptor for the return',
	},

	// ----------------------------------
	//         transaction: simulateVoid
	// ----------------------------------
	{
		displayName: 'Transaction Token',
		name: 'voidTransactionToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateVoid'],
			},
		},
		description: 'Token of the transaction to void',
	},
	{
		displayName: 'Void Type',
		name: 'voidType',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['transaction'],
				operation: ['simulateVoid'],
			},
		},
		options: [
			{ name: 'Authorization Reversal', value: 'AUTHORIZATION_REVERSAL' },
			{ name: 'Authorization Expiry', value: 'AUTHORIZATION_EXPIRY' },
		],
		default: 'AUTHORIZATION_REVERSAL',
		description: 'Type of void operation',
	},
];

export async function executeTransaction(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[];

	if (operation === 'get') {
		const transactionToken = this.getNodeParameter('transactionToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/transactions/${transactionToken}`);
	} else if (operation === 'getMany') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i) as IDataObject;

		const qs: IDataObject = {};
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.result) qs.result = filters.result;
		if (filters.status) qs.status = filters.status;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(this, 'GET', '/transactions', {}, qs);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			responseData = await lithicApiRequest(this, 'GET', '/transactions', {}, qs);
			responseData = (responseData as IDataObject).data as IDataObject[];
		}
	} else if (operation === 'getByCard') {
		const cardToken = this.getNodeParameter('cardToken', i) as string;
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i) as IDataObject;

		const qs: IDataObject = { card_token: cardToken };
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.result) qs.result = filters.result;
		if (filters.status) qs.status = filters.status;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(this, 'GET', '/transactions', {}, qs);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			responseData = await lithicApiRequest(this, 'GET', '/transactions', {}, qs);
			responseData = (responseData as IDataObject).data as IDataObject[];
		}
	} else if (operation === 'getByAccount') {
		const accountToken = this.getNodeParameter('accountToken', i) as string;
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i) as IDataObject;

		const qs: IDataObject = { account_token: accountToken };
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.result) qs.result = filters.result;
		if (filters.status) qs.status = filters.status;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(this, 'GET', '/transactions', {}, qs);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			responseData = await lithicApiRequest(this, 'GET', '/transactions', {}, qs);
			responseData = (responseData as IDataObject).data as IDataObject[];
		}
	} else if (operation === 'search') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i) as IDataObject;
		const searchFilters = this.getNodeParameter('searchFilters', i) as IDataObject;

		const qs: IDataObject = {};
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.result) qs.result = filters.result;
		if (filters.status) qs.status = filters.status;
		if (searchFilters.cardToken) qs.card_token = searchFilters.cardToken;
		if (searchFilters.accountToken) qs.account_token = searchFilters.accountToken;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(this, 'GET', '/transactions', {}, qs);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			responseData = await lithicApiRequest(this, 'GET', '/transactions', {}, qs);
			responseData = (responseData as IDataObject).data as IDataObject[];
		}
	} else if (operation === 'getEnhancedData') {
		const transactionToken = this.getNodeParameter('transactionToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/transactions/${transactionToken}/enhanced_commercial_data`);
	} else if (operation === 'simulateAuthorization') {
		const pan = this.getNodeParameter('pan', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;
		const descriptor = this.getNodeParameter('descriptor', i) as string;
		const options = this.getNodeParameter('simulationOptions', i) as IDataObject;

		responseData = await simulateAuthorization(this, {
			pan,
			amount,
			descriptor,
			mcc: options.mcc as string,
			merchantAcceptorId: options.merchantAcceptorId as string,
			partialApprovalCapable: options.partialApprovalCapable as boolean,
		});
	} else if (operation === 'simulateAuthorizationAdvice') {
		const transactionToken = this.getNodeParameter('adviceTransactionToken', i) as string;
		const amount = this.getNodeParameter('adviceAmount', i) as number;

		responseData = await simulateAuthorizationAdvice(this, transactionToken, amount);
	} else if (operation === 'simulateClearing') {
		const transactionToken = this.getNodeParameter('clearingTransactionToken', i) as string;
		const options = this.getNodeParameter('clearingOptions', i) as IDataObject;

		responseData = await simulateClearing(this, { token: transactionToken, amount: options.amount as number });
	} else if (operation === 'simulateReturn') {
		const pan = this.getNodeParameter('returnPan', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;
		const descriptor = this.getNodeParameter('returnDescriptor', i) as string;

		responseData = await simulateReturn(this, { pan, amount, descriptor });
	} else if (operation === 'simulateVoid') {
		const transactionToken = this.getNodeParameter('voidTransactionToken', i) as string;

		responseData = await simulateVoid(this, { token: transactionToken });
	} else {
		throw new Error(`Unknown operation: ${operation}`);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
