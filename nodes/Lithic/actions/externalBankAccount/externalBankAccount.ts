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

export const externalBankAccountOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new external bank account',
				action: 'Create an external bank account',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get an external bank account by token',
				action: 'Get an external bank account',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all external bank accounts',
				action: 'List external bank accounts',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update an external bank account',
				action: 'Update an external bank account',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete an external bank account',
				action: 'Delete an external bank account',
			},
			{
				name: 'Verify',
				value: 'verify',
				description: 'Verify micro deposits',
				action: 'Verify an external bank account',
			},
			{
				name: 'Retry Micro Deposits',
				value: 'retryMicroDeposits',
				description: 'Retry micro deposits verification',
				action: 'Retry micro deposits',
			},
			{
				name: 'Get Micro Deposit Status',
				value: 'getMicroDepositStatus',
				description: 'Get micro deposit verification status',
				action: 'Get micro deposit status',
			},
		],
		default: 'list',
	},
];

export const externalBankAccountFields: INodeProperties[] = [
	// ----------------------------------
	//         externalBankAccount: create
	// ----------------------------------
	{
		displayName: 'Owner',
		name: 'owner',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		description: 'The name of the account owner',
	},
	{
		displayName: 'Routing Number',
		name: 'routingNumber',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		description: 'Bank routing number (9 digits)',
	},
	{
		displayName: 'Account Number',
		name: 'accountNumber',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		description: 'Bank account number',
	},
	{
		displayName: 'Owner Type',
		name: 'ownerType',
		type: 'options',
		required: true,
		options: [
			{ name: 'Individual', value: 'INDIVIDUAL' },
			{ name: 'Business', value: 'BUSINESS' },
		],
		default: 'INDIVIDUAL',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		description: 'Type of account owner',
	},
	{
		displayName: 'Account Type',
		name: 'accountType',
		type: 'options',
		required: true,
		options: [
			{ name: 'Checking', value: 'CHECKING' },
			{ name: 'Savings', value: 'SAVINGS' },
		],
		default: 'CHECKING',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		description: 'Type of bank account',
	},
	{
		displayName: 'Verification Method',
		name: 'verificationMethod',
		type: 'options',
		required: true,
		options: [
			{ name: 'Manual (Micro Deposits)', value: 'MANUAL' },
			{ name: 'Plaid', value: 'PLAID' },
			{ name: 'Prenote', value: 'PRENOTE' },
			{ name: 'Externally Verified', value: 'EXTERNALLY_VERIFIED' },
		],
		default: 'MANUAL',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		description: 'Method to verify the bank account',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Nickname for the account',
			},
			{
				displayName: 'Financial Account Token',
				name: 'financial_account_token',
				type: 'string',
				default: '',
				description: 'Financial account token to associate with',
			},
			{
				displayName: 'Company ID',
				name: 'company_id',
				type: 'string',
				default: '',
				description: 'Company ID for ACH transfers',
			},
			{
				displayName: 'DOB',
				name: 'dob',
				type: 'string',
				default: '',
				description: 'Date of birth (YYYY-MM-DD) for individual owners',
			},
			{
				displayName: 'Do Micro Deposits',
				name: 'do_micro_deposits',
				type: 'boolean',
				default: true,
				description: 'Whether to initiate micro deposits for verification',
			},
			{
				displayName: 'Plaid Processor Token',
				name: 'processor_token',
				type: 'string',
				default: '',
				description: 'Plaid processor token for Plaid verification',
			},
		],
	},

	// ----------------------------------
	//         externalBankAccount: get, update, delete, verify, retry, getMicroDepositStatus
	// ----------------------------------
	{
		displayName: 'External Bank Account Token',
		name: 'externalBankAccountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['get', 'update', 'delete', 'verify', 'retryMicroDeposits', 'getMicroDepositStatus'],
			},
		},
		description: 'The unique token identifying the external bank account',
	},

	// ----------------------------------
	//         externalBankAccount: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'New nickname for the account',
			},
			{
				displayName: 'Owner',
				name: 'owner',
				type: 'string',
				default: '',
				description: 'New owner name',
			},
		],
	},

	// ----------------------------------
	//         externalBankAccount: verify
	// ----------------------------------
	{
		displayName: 'Micro Deposit Amount 1',
		name: 'microDepositAmount1',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['verify'],
			},
		},
		description: 'First micro deposit amount in cents',
	},
	{
		displayName: 'Micro Deposit Amount 2',
		name: 'microDepositAmount2',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
				operation: ['verify'],
			},
		},
		description: 'Second micro deposit amount in cents',
	},

	// ----------------------------------
	//         externalBankAccount: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['externalBankAccount'],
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
				resource: ['externalBankAccount'],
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
				resource: ['externalBankAccount'],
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
				displayName: 'Owner Type',
				name: 'owner_types',
				type: 'multiOptions',
				options: [
					{ name: 'Individual', value: 'INDIVIDUAL' },
					{ name: 'Business', value: 'BUSINESS' },
				],
				default: [],
				description: 'Filter by owner type',
			},
			{
				displayName: 'State',
				name: 'states',
				type: 'multiOptions',
				options: [
					{ name: 'Enabled', value: 'ENABLED' },
					{ name: 'Closed', value: 'CLOSED' },
					{ name: 'Paused', value: 'PAUSED' },
				],
				default: [],
				description: 'Filter by account state',
			},
			{
				displayName: 'Verification State',
				name: 'verification_states',
				type: 'multiOptions',
				options: [
					{ name: 'Pending', value: 'PENDING' },
					{ name: 'Enabled', value: 'ENABLED' },
					{ name: 'Failed Verification', value: 'FAILED_VERIFICATION' },
					{ name: 'Insufficient Funds', value: 'INSUFFICIENT_FUNDS' },
				],
				default: [],
				description: 'Filter by verification state',
			},
		],
	},
];

export async function executeExternalBankAccount(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const owner = this.getNodeParameter('owner', i) as string;
		const routingNumber = this.getNodeParameter('routingNumber', i) as string;
		const accountNumber = this.getNodeParameter('accountNumber', i) as string;
		const ownerType = this.getNodeParameter('ownerType', i) as string;
		const accountType = this.getNodeParameter('accountType', i) as string;
		const verificationMethod = this.getNodeParameter('verificationMethod', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			owner,
			routing_number: routingNumber,
			account_number: accountNumber,
			owner_type: ownerType,
			type: accountType,
			verification_method: verificationMethod,
		};

		if (additionalOptions.name) body.name = additionalOptions.name;
		if (additionalOptions.financial_account_token) body.financial_account_token = additionalOptions.financial_account_token;
		if (additionalOptions.company_id) body.company_id = additionalOptions.company_id;
		if (additionalOptions.dob) body.dob = additionalOptions.dob;
		if (additionalOptions.do_micro_deposits !== undefined) body.do_micro_deposits = additionalOptions.do_micro_deposits;
		if (additionalOptions.processor_token) body.processor_token = additionalOptions.processor_token;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.EXTERNAL_BANK_ACCOUNTS,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.EXTERNAL_BANK_ACCOUNTS}/${externalBankAccountToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.financial_account_token) qs.financial_account_token = filters.financial_account_token;
		if (filters.owner_types && (filters.owner_types as string[]).length > 0) {
			qs.owner_types = (filters.owner_types as string[]).join(',');
		}
		if (filters.states && (filters.states as string[]).length > 0) {
			qs.states = (filters.states as string[]).join(',');
		}
		if (filters.verification_states && (filters.verification_states as string[]).length > 0) {
			qs.verification_states = (filters.verification_states as string[]).join(',');
		}

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.EXTERNAL_BANK_ACCOUNTS,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.EXTERNAL_BANK_ACCOUNTS,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'update') {
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		const updateFields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

		const body: IDataObject = {};
		if (updateFields.name) body.name = updateFields.name;
		if (updateFields.owner) body.owner = updateFields.owner;

		responseData = await lithicApiRequest(
			this,
			'PATCH',
			`${API_PATHS.EXTERNAL_BANK_ACCOUNTS}/${externalBankAccountToken}`,
			body,
		);
	}

	if (operation === 'delete') {
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'DELETE',
			`${API_PATHS.EXTERNAL_BANK_ACCOUNTS}/${externalBankAccountToken}`,
		);
	}

	if (operation === 'verify') {
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		const microDepositAmount1 = this.getNodeParameter('microDepositAmount1', i) as number;
		const microDepositAmount2 = this.getNodeParameter('microDepositAmount2', i) as number;

		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.EXTERNAL_BANK_ACCOUNTS}/${externalBankAccountToken}/micro_deposits`,
			{
				micro_deposits: [microDepositAmount1, microDepositAmount2],
			},
		);
	}

	if (operation === 'retryMicroDeposits') {
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.EXTERNAL_BANK_ACCOUNTS}/${externalBankAccountToken}/retry_micro_deposits`,
		);
	}

	if (operation === 'getMicroDepositStatus') {
		const externalBankAccountToken = this.getNodeParameter('externalBankAccountToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.EXTERNAL_BANK_ACCOUNTS}/${externalBankAccountToken}`,
		);
		// Return only verification-related fields
		responseData = {
			token: (responseData as IDataObject).token,
			verification_state: (responseData as IDataObject).verification_state,
			verification_failed_reason: (responseData as IDataObject).verification_failed_reason,
		};
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
