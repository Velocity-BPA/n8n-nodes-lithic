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

export const bookTransferOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new book transfer',
				action: 'Create a book transfer',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a book transfer by token',
				action: 'Get a book transfer',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all book transfers',
				action: 'List book transfers',
			},
			{
				name: 'Reverse',
				value: 'reverse',
				description: 'Reverse a book transfer',
				action: 'Reverse a book transfer',
			},
		],
		default: 'list',
	},
];

export const bookTransferFields: INodeProperties[] = [
	// ----------------------------------
	//         bookTransfer: create
	// ----------------------------------
	{
		displayName: 'From Financial Account Token',
		name: 'fromToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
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
				resource: ['bookTransfer'],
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
				resource: ['bookTransfer'],
				operation: ['create'],
			},
		},
		description: 'Amount to transfer in cents',
	},
	{
		displayName: 'Category',
		name: 'category',
		type: 'options',
		required: true,
		options: [
			{ name: 'Adjustment', value: 'ADJUSTMENT' },
			{ name: 'Balance Refund', value: 'BALANCE_REFUND' },
			{ name: 'Dispute', value: 'DISPUTE' },
			{ name: 'Transfer', value: 'TRANSFER' },
		],
		default: 'TRANSFER',
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
				operation: ['create'],
			},
		},
		description: 'Category of the book transfer',
	},
	{
		displayName: 'Type',
		name: 'type',
		type: 'options',
		required: true,
		options: [
			{ name: 'ATM Withdrawal', value: 'ATM_WITHDRAWAL' },
			{ name: 'ATM Decline', value: 'ATM_DECLINE' },
			{ name: 'International ATM Withdrawal', value: 'INTERNATIONAL_ATM_WITHDRAWAL' },
			{ name: 'Inactivity', value: 'INACTIVITY' },
			{ name: 'Statement', value: 'STATEMENT' },
			{ name: 'Monthly', value: 'MONTHLY' },
			{ name: 'Quarterly', value: 'QUARTERLY' },
			{ name: 'Annual', value: 'ANNUAL' },
			{ name: 'Customer Service', value: 'CUSTOMER_SERVICE' },
			{ name: 'Account Maintenance', value: 'ACCOUNT_MAINTENANCE' },
			{ name: 'Account Activation', value: 'ACCOUNT_ACTIVATION' },
			{ name: 'Account Closure', value: 'ACCOUNT_CLOSURE' },
			{ name: 'Card Replacement', value: 'CARD_REPLACEMENT' },
			{ name: 'Card Delivery', value: 'CARD_DELIVERY' },
			{ name: 'Card Create', value: 'CARD_CREATE' },
			{ name: 'Currency Conversion', value: 'CURRENCY_CONVERSION' },
			{ name: 'Interest', value: 'INTEREST' },
			{ name: 'Late Payment', value: 'LATE_PAYMENT' },
			{ name: 'Bill Payment', value: 'BILL_PAYMENT' },
			{ name: 'Cash Back', value: 'CASH_BACK' },
			{ name: 'Account To Account', value: 'ACCOUNT_TO_ACCOUNT' },
			{ name: 'Card To Card', value: 'CARD_TO_CARD' },
			{ name: 'Disburse', value: 'DISBURSE' },
			{ name: 'Billing Error', value: 'BILLING_ERROR' },
			{ name: 'Loss Write Off', value: 'LOSS_WRITE_OFF' },
			{ name: 'Expired Card', value: 'EXPIRED_CARD' },
			{ name: 'Early Debit Recovery', value: 'EARLY_DEBIT_RECOVERY' },
			{ name: 'CIP Adjustment', value: 'CIP_ADJUSTMENT' },
			{ name: 'Collection', value: 'COLLECTION' },
			{ name: 'Benign Fraud', value: 'BENIGN_FRAUD' },
			{ name: 'Provisional Credit', value: 'PROVISIONAL_CREDIT' },
			{ name: 'Provisional Credit Reversal', value: 'PROVISIONAL_CREDIT_REVERSAL' },
			{ name: 'Interest Reversal', value: 'INTEREST_REVERSAL' },
			{ name: 'Fee Reversal', value: 'FEE_REVERSAL' },
			{ name: 'Dispute Won', value: 'DISPUTE_WON' },
			{ name: 'Transfer', value: 'TRANSFER' },
		],
		default: 'TRANSFER',
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
				operation: ['create'],
			},
		},
		description: 'Type of the book transfer',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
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
			{
				displayName: 'Subtype',
				name: 'subtype',
				type: 'string',
				default: '',
				description: 'Optional subtype for the transfer',
			},
		],
	},

	// ----------------------------------
	//         bookTransfer: get, reverse
	// ----------------------------------
	{
		displayName: 'Book Transfer Token',
		name: 'bookTransferToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
				operation: ['get', 'reverse'],
			},
		},
		description: 'The unique token identifying the book transfer',
	},

	// ----------------------------------
	//         bookTransfer: reverse
	// ----------------------------------
	{
		displayName: 'Reversal Memo',
		name: 'reversalMemo',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
				operation: ['reverse'],
			},
		},
		description: 'Optional memo for the reversal',
	},

	// ----------------------------------
	//         bookTransfer: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['bookTransfer'],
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
				resource: ['bookTransfer'],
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
				resource: ['bookTransfer'],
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
			{
				displayName: 'Category',
				name: 'category',
				type: 'options',
				options: [
					{ name: 'Adjustment', value: 'ADJUSTMENT' },
					{ name: 'Balance Refund', value: 'BALANCE_REFUND' },
					{ name: 'Dispute', value: 'DISPUTE' },
					{ name: 'Transfer', value: 'TRANSFER' },
				],
				default: 'TRANSFER',
				description: 'Filter by transfer category',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Declined', value: 'DECLINED' },
					{ name: 'Pending', value: 'PENDING' },
					{ name: 'Reversed', value: 'REVERSED' },
					{ name: 'Settled', value: 'SETTLED' },
				],
				default: 'SETTLED',
				description: 'Filter by transfer status',
			},
		],
	},
];

export async function executeBookTransfer(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const fromToken = this.getNodeParameter('fromToken', i) as string;
		const toToken = this.getNodeParameter('toToken', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;
		const category = this.getNodeParameter('category', i) as string;
		const type = this.getNodeParameter('type', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			from_financial_account_token: fromToken,
			to_financial_account_token: toToken,
			amount,
			category,
			type,
		};

		if (additionalOptions.memo) body.memo = additionalOptions.memo;
		if (additionalOptions.token) body.token = additionalOptions.token;
		if (additionalOptions.subtype) body.subtype = additionalOptions.subtype;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.BOOK_TRANSFERS,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const bookTransferToken = this.getNodeParameter('bookTransferToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.BOOK_TRANSFERS}/${bookTransferToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.financial_account_token) qs.financial_account_token = filters.financial_account_token;
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.category) qs.category = filters.category;
		if (filters.status) qs.status = filters.status;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.BOOK_TRANSFERS,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.BOOK_TRANSFERS,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'reverse') {
		const bookTransferToken = this.getNodeParameter('bookTransferToken', i) as string;
		const reversalMemo = this.getNodeParameter('reversalMemo', i, '') as string;

		const body: IDataObject = {};
		if (reversalMemo) body.memo = reversalMemo;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.BOOK_TRANSFERS}/${bookTransferToken}/reverse`,
			body,
			{},
			headers,
		);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
