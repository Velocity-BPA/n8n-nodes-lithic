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
import { API_PATHS, buildPath } from '../../constants/endpoints';

export const authorizationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['authorization'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get an authorization by token',
				action: 'Get an authorization',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all authorizations',
				action: 'List authorizations',
			},
			{
				name: 'Get Pending',
				value: 'getPending',
				description: 'Get pending authorizations',
				action: 'Get pending authorizations',
			},
			{
				name: 'Approve',
				value: 'approve',
				description: 'Approve a pending authorization',
				action: 'Approve an authorization',
			},
			{
				name: 'Decline',
				value: 'decline',
				description: 'Decline a pending authorization',
				action: 'Decline an authorization',
			},
			{
				name: 'Simulate',
				value: 'simulate',
				description: 'Simulate an authorization (sandbox only)',
				action: 'Simulate an authorization',
			},
		],
		default: 'list',
	},
];

export const authorizationFields: INodeProperties[] = [
	// ----------------------------------
	//         authorization: get
	// ----------------------------------
	{
		displayName: 'Authorization Token',
		name: 'authorizationToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['get', 'approve', 'decline'],
			},
		},
		description: 'The unique token identifying the authorization',
	},

	// ----------------------------------
	//         authorization: approve
	// ----------------------------------
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['approve'],
			},
		},
		description: 'The amount to approve in cents',
	},

	// ----------------------------------
	//         authorization: decline
	// ----------------------------------
	{
		displayName: 'Decline Reason',
		name: 'declineReason',
		type: 'options',
		required: false,
		default: '',
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['decline'],
			},
		},
		options: [
			{ name: 'Insufficient Funds', value: 'INSUFFICIENT_FUNDS' },
			{ name: 'Invalid Amount', value: 'INVALID_AMOUNT' },
			{ name: 'Invalid Card', value: 'INVALID_CARD' },
			{ name: 'Invalid Merchant', value: 'INVALID_MERCHANT' },
			{ name: 'Invalid Transaction', value: 'INVALID_TRANSACTION' },
			{ name: 'Other', value: 'OTHER' },
		],
		description: 'The reason for declining the authorization',
	},

	// ----------------------------------
	//         authorization: simulate
	// ----------------------------------
	{
		displayName: 'Card Token',
		name: 'cardToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['simulate'],
			},
		},
		description: 'The card token to simulate authorization for',
	},
	{
		displayName: 'Merchant Amount',
		name: 'merchantAmount',
		type: 'number',
		required: true,
		default: 100,
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['simulate'],
			},
		},
		description: 'Amount in cents to authorize',
	},
	{
		displayName: 'Merchant Descriptor',
		name: 'merchantDescriptor',
		type: 'string',
		required: true,
		default: 'Test Merchant',
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['simulate'],
			},
		},
		description: 'Description of the merchant',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['simulate'],
			},
		},
		options: [
			{
				displayName: 'Merchant MCC',
				name: 'merchantMcc',
				type: 'string',
				default: '5411',
				description: 'Merchant Category Code (MCC)',
			},
			{
				displayName: 'Merchant City',
				name: 'merchantCity',
				type: 'string',
				default: '',
				description: 'Merchant city',
			},
			{
				displayName: 'Merchant State',
				name: 'merchantState',
				type: 'string',
				default: '',
				description: 'Merchant state',
			},
			{
				displayName: 'Merchant Country',
				name: 'merchantCountry',
				type: 'string',
				default: 'USA',
				description: 'Merchant country',
			},
			{
				displayName: 'PAN Entry Mode',
				name: 'panEntryMode',
				type: 'options',
				default: 'CHIP',
				options: [
					{ name: 'Chip', value: 'CHIP' },
					{ name: 'Contactless', value: 'CONTACTLESS' },
					{ name: 'Key Entered', value: 'KEY_ENTERED' },
					{ name: 'Mag Stripe', value: 'MAG_STRIPE' },
				],
				description: 'How the card PAN was entered',
			},
			{
				displayName: 'Partial Approval Capable',
				name: 'partialApprovalCapable',
				type: 'boolean',
				default: false,
				description: 'Whether partial approval is supported',
			},
		],
	},

	// ----------------------------------
	//         authorization: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['list', 'getPending'],
			},
		},
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		default: 50,
		displayOptions: {
			show: {
				resource: ['authorization'],
				operation: ['list', 'getPending'],
				returnAll: [false],
			},
		},
		typeOptions: {
			minValue: 1,
			maxValue: 1000,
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
				resource: ['authorization'],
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
				displayName: 'Card Token',
				name: 'card_token',
				type: 'string',
				default: '',
				description: 'Filter by card token',
			},
			{
				displayName: 'Begin Date',
				name: 'begin',
				type: 'dateTime',
				default: '',
				description: 'Filter authorizations after this date',
			},
			{
				displayName: 'End Date',
				name: 'end',
				type: 'dateTime',
				default: '',
				description: 'Filter authorizations before this date',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: '',
				options: [
					{ name: 'Pending', value: 'PENDING' },
					{ name: 'Approved', value: 'APPROVED' },
					{ name: 'Declined', value: 'DECLINED' },
					{ name: 'Reversed', value: 'REVERSED' },
				],
				description: 'Filter by authorization status',
			},
		],
	},
];

export async function executeAuthorization(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'get') {
		const authorizationToken = this.getNodeParameter('authorizationToken', i) as string;
		const endpoint = buildPath(API_PATHS.AUTHORIZATION, { token: authorizationToken });
		responseData = await lithicApiRequest(this, 'GET', endpoint);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.account_token) qs.account_token = filters.account_token;
		if (filters.card_token) qs.card_token = filters.card_token;
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.status) qs.status = filters.status;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.AUTHORIZATIONS,
				undefined,
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(this, 'GET', API_PATHS.AUTHORIZATIONS, undefined, qs);
			responseData = (response.data as IDataObject[]) || response;
		}
	}

	if (operation === 'getPending') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.AUTHORIZATION_PENDING,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			const response = await lithicApiRequest(this, 'GET', API_PATHS.AUTHORIZATION_PENDING, undefined, { page_size: limit });
			responseData = (response.data as IDataObject[]) || response;
		}
	}

	if (operation === 'approve') {
		const authorizationToken = this.getNodeParameter('authorizationToken', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;

		const endpoint = buildPath(API_PATHS.AUTHORIZATION_APPROVE, { token: authorizationToken });
		const body: IDataObject = { amount };

		responseData = await lithicApiRequest(this, 'POST', endpoint, body);
	}

	if (operation === 'decline') {
		const authorizationToken = this.getNodeParameter('authorizationToken', i) as string;
		const declineReason = this.getNodeParameter('declineReason', i, '') as string;

		const endpoint = buildPath(API_PATHS.AUTHORIZATION_DECLINE, { token: authorizationToken });
		const body: IDataObject = {};
		if (declineReason) body.decline_reason = declineReason;

		responseData = await lithicApiRequest(this, 'POST', endpoint, body);
	}

	if (operation === 'simulate') {
		const cardToken = this.getNodeParameter('cardToken', i) as string;
		const merchantAmount = this.getNodeParameter('merchantAmount', i) as number;
		const merchantDescriptor = this.getNodeParameter('merchantDescriptor', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			pan: cardToken,
			amount: merchantAmount,
			descriptor: merchantDescriptor,
		};

		if (additionalOptions.merchantMcc) body.mcc = additionalOptions.merchantMcc;
		if (additionalOptions.merchantCity) body.merchant_city = additionalOptions.merchantCity;
		if (additionalOptions.merchantState) body.merchant_state = additionalOptions.merchantState;
		if (additionalOptions.merchantCountry) body.merchant_country = additionalOptions.merchantCountry;
		if (additionalOptions.panEntryMode) body.pan_entry_mode = additionalOptions.panEntryMode;
		if (additionalOptions.partialApprovalCapable) body.partial_approval_capable = additionalOptions.partialApprovalCapable;

		responseData = await lithicApiRequest(this, 'POST', API_PATHS.SIMULATE_AUTHORIZATION, body);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
