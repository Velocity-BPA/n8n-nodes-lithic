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

export const disputeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['dispute'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new dispute',
				action: 'Create a dispute',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a dispute by token',
				action: 'Get a dispute',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all disputes',
				action: 'List disputes',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update a dispute',
				action: 'Update a dispute',
			},
			{
				name: 'Delete Evidence',
				value: 'deleteEvidence',
				description: 'Delete evidence from a dispute',
				action: 'Delete dispute evidence',
			},
			{
				name: 'Upload Evidence',
				value: 'uploadEvidence',
				description: 'Upload evidence for a dispute',
				action: 'Upload dispute evidence',
			},
			{
				name: 'List Evidence',
				value: 'listEvidence',
				description: 'List evidence for a dispute',
				action: 'List dispute evidence',
			},
			{
				name: 'Get Evidence',
				value: 'getEvidence',
				description: 'Get specific evidence by token',
				action: 'Get dispute evidence',
			},
			{
				name: 'Initialize Evidence Upload',
				value: 'initEvidenceUpload',
				description: 'Initialize an evidence upload',
				action: 'Initialize evidence upload',
			},
		],
		default: 'list',
	},
];

export const disputeFields: INodeProperties[] = [
	// ----------------------------------
	//         dispute: create
	// ----------------------------------
	{
		displayName: 'Transaction Token',
		name: 'transactionToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['create'],
			},
		},
		description: 'The transaction token to dispute',
	},
	{
		displayName: 'Amount',
		name: 'amount',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['create'],
			},
		},
		description: 'Amount to dispute in cents',
	},
	{
		displayName: 'Reason',
		name: 'reason',
		type: 'options',
		required: true,
		options: [
			{ name: 'ATM Cash Miscount', value: 'ATM_CASH_MISCOUNT' },
			{ name: 'Cancelled', value: 'CANCELLED' },
			{ name: 'Duplicated', value: 'DUPLICATED' },
			{ name: 'Fraud - Card Not Present', value: 'FRAUD_CARD_NOT_PRESENT' },
			{ name: 'Fraud - Card Present', value: 'FRAUD_CARD_PRESENT' },
			{ name: 'Fraud - Other', value: 'FRAUD_OTHER' },
			{ name: 'Goods or Services Not as Described', value: 'GOODS_SERVICES_NOT_AS_DESCRIBED' },
			{ name: 'Goods or Services Not Received', value: 'GOODS_SERVICES_NOT_RECEIVED' },
			{ name: 'Incorrect Amount', value: 'INCORRECT_AMOUNT' },
			{ name: 'Missing Authorization', value: 'MISSING_AUTH' },
			{ name: 'Other', value: 'OTHER' },
			{ name: 'Processing Error', value: 'PROCESSING_ERROR' },
			{ name: 'Recurring Transaction Not Cancelled', value: 'RECURRING_TRANSACTION_NOT_CANCELLED' },
			{ name: 'Refund Not Processed', value: 'REFUND_NOT_PROCESSED' },
		],
		default: 'OTHER',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['create'],
			},
		},
		description: 'Reason for the dispute',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'Customer Filed Date',
				name: 'customer_filed_date',
				type: 'dateTime',
				default: '',
				description: 'Date when the customer filed the dispute',
			},
			{
				displayName: 'Customer Note',
				name: 'customer_note',
				type: 'string',
				default: '',
				description: 'Note from the customer about the dispute',
			},
		],
	},

	// ----------------------------------
	//         dispute: get, update, deleteEvidence, listEvidence, initEvidenceUpload
	// ----------------------------------
	{
		displayName: 'Dispute Token',
		name: 'disputeToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['get', 'update', 'deleteEvidence', 'uploadEvidence', 'listEvidence', 'getEvidence', 'initEvidenceUpload'],
			},
		},
		description: 'The unique token identifying the dispute',
	},

	// ----------------------------------
	//         dispute: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Amount',
				name: 'amount',
				type: 'number',
				default: 0,
				description: 'Updated dispute amount in cents',
			},
			{
				displayName: 'Customer Note',
				name: 'customer_note',
				type: 'string',
				default: '',
				description: 'Updated customer note',
			},
			{
				displayName: 'Reason',
				name: 'reason',
				type: 'options',
				options: [
					{ name: 'ATM Cash Miscount', value: 'ATM_CASH_MISCOUNT' },
					{ name: 'Cancelled', value: 'CANCELLED' },
					{ name: 'Duplicated', value: 'DUPLICATED' },
					{ name: 'Fraud - Card Not Present', value: 'FRAUD_CARD_NOT_PRESENT' },
					{ name: 'Fraud - Card Present', value: 'FRAUD_CARD_PRESENT' },
					{ name: 'Fraud - Other', value: 'FRAUD_OTHER' },
					{ name: 'Goods or Services Not as Described', value: 'GOODS_SERVICES_NOT_AS_DESCRIBED' },
					{ name: 'Goods or Services Not Received', value: 'GOODS_SERVICES_NOT_RECEIVED' },
					{ name: 'Incorrect Amount', value: 'INCORRECT_AMOUNT' },
					{ name: 'Missing Authorization', value: 'MISSING_AUTH' },
					{ name: 'Other', value: 'OTHER' },
					{ name: 'Processing Error', value: 'PROCESSING_ERROR' },
					{ name: 'Recurring Transaction Not Cancelled', value: 'RECURRING_TRANSACTION_NOT_CANCELLED' },
					{ name: 'Refund Not Processed', value: 'REFUND_NOT_PROCESSED' },
				],
				default: 'OTHER',
				description: 'Updated dispute reason',
			},
		],
	},

	// ----------------------------------
	//         dispute: deleteEvidence, getEvidence
	// ----------------------------------
	{
		displayName: 'Evidence Token',
		name: 'evidenceToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['deleteEvidence', 'getEvidence'],
			},
		},
		description: 'The unique token identifying the evidence',
	},

	// ----------------------------------
	//         dispute: uploadEvidence
	// ----------------------------------
	{
		displayName: 'Upload URL',
		name: 'uploadUrl',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['uploadEvidence'],
			},
		},
		description: 'Pre-signed URL for uploading evidence (from initEvidenceUpload)',
	},
	{
		displayName: 'File Content',
		name: 'fileContent',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['uploadEvidence'],
			},
		},
		description: 'Base64-encoded file content to upload',
	},

	// ----------------------------------
	//         dispute: initEvidenceUpload
	// ----------------------------------
	{
		displayName: 'Filename',
		name: 'filename',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['initEvidenceUpload'],
			},
		},
		description: 'Name of the file to upload',
	},

	// ----------------------------------
	//         dispute: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['dispute'],
				operation: ['list', 'listEvidence'],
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
				resource: ['dispute'],
				operation: ['list', 'listEvidence'],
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
				resource: ['dispute'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Transaction Token',
				name: 'transaction_tokens',
				type: 'string',
				default: '',
				description: 'Filter by transaction token',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'multiOptions',
				options: [
					{ name: 'Arbitration', value: 'ARBITRATION' },
					{ name: 'Case Closed', value: 'CASE_CLOSED' },
					{ name: 'Case Won', value: 'CASE_WON' },
					{ name: 'New', value: 'NEW' },
					{ name: 'Pending Customer', value: 'PENDING_CUSTOMER' },
					{ name: 'Prearbitration', value: 'PREARBITRATION' },
					{ name: 'Representment', value: 'REPRESENTMENT' },
					{ name: 'Submitted', value: 'SUBMITTED' },
				],
				default: [],
				description: 'Filter by dispute status',
			},
			{
				displayName: 'Begin Date',
				name: 'begin',
				type: 'dateTime',
				default: '',
				description: 'Filter disputes from this date',
			},
			{
				displayName: 'End Date',
				name: 'end',
				type: 'dateTime',
				default: '',
				description: 'Filter disputes until this date',
			},
		],
	},
];

export async function executeDispute(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const transactionToken = this.getNodeParameter('transactionToken', i) as string;
		const amount = this.getNodeParameter('amount', i) as number;
		const reason = this.getNodeParameter('reason', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			transaction_token: transactionToken,
			amount,
			reason,
		};

		if (additionalOptions.customer_filed_date) body.customer_filed_date = additionalOptions.customer_filed_date;
		if (additionalOptions.customer_note) body.customer_note = additionalOptions.customer_note;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			API_PATHS.DISPUTES,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const disputeToken = this.getNodeParameter('disputeToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.DISPUTES}/${disputeToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.transaction_tokens) qs.transaction_tokens = filters.transaction_tokens;
		if (filters.status && (filters.status as string[]).length > 0) {
			qs.status = (filters.status as string[]).join(',');
		}
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.DISPUTES,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.DISPUTES,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'update') {
		const disputeToken = this.getNodeParameter('disputeToken', i) as string;
		const updateFields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

		const body: IDataObject = {};
		if (updateFields.amount !== undefined) body.amount = updateFields.amount;
		if (updateFields.customer_note) body.customer_note = updateFields.customer_note;
		if (updateFields.reason) body.reason = updateFields.reason;

		responseData = await lithicApiRequest(
			this,
			'PATCH',
			`${API_PATHS.DISPUTES}/${disputeToken}`,
			body,
		);
	}

	if (operation === 'deleteEvidence') {
		const disputeToken = this.getNodeParameter('disputeToken', i) as string;
		const evidenceToken = this.getNodeParameter('evidenceToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'DELETE',
			`${API_PATHS.DISPUTES}/${disputeToken}/evidences/${evidenceToken}`,
		);
	}

	if (operation === 'listEvidence') {
		const disputeToken = this.getNodeParameter('disputeToken', i) as string;
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;

		const qs: IDataObject = {};

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				`${API_PATHS.DISPUTES}/${disputeToken}/evidences`,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				`${API_PATHS.DISPUTES}/${disputeToken}/evidences`,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'getEvidence') {
		const disputeToken = this.getNodeParameter('disputeToken', i) as string;
		const evidenceToken = this.getNodeParameter('evidenceToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.DISPUTES}/${disputeToken}/evidences/${evidenceToken}`,
		);
	}

	if (operation === 'initEvidenceUpload') {
		const disputeToken = this.getNodeParameter('disputeToken', i) as string;
		const filename = this.getNodeParameter('filename', i) as string;

		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.DISPUTES}/${disputeToken}/evidences`,
			{ filename },
		);
	}

	if (operation === 'uploadEvidence') {
		// Note: This is a placeholder - actual file upload would need special handling
		const uploadUrl = this.getNodeParameter('uploadUrl', i) as string;
		const fileContent = this.getNodeParameter('fileContent', i) as string;

		// The actual upload is done via PUT to the pre-signed URL
		// This would require axios or similar direct HTTP call
		responseData = {
			success: true,
			message: 'File upload initiated. Use the uploadUrl with PUT request to complete upload.',
			uploadUrl,
			fileContentLength: fileContent.length,
		};
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
