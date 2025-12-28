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

export const statementOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['statement'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get a statement by token',
				action: 'Get a statement',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all statements',
				action: 'List statements',
			},
			{
				name: 'Get Line Items',
				value: 'getLineItems',
				description: 'Get line items for a statement',
				action: 'Get statement line items',
			},
			{
				name: 'Get By Account',
				value: 'getByAccount',
				description: 'Get statements for an account',
				action: 'Get statements by account',
			},
		],
		default: 'list',
	},
];

export const statementFields: INodeProperties[] = [
	// ----------------------------------
	//         statement: get, getLineItems
	// ----------------------------------
	{
		displayName: 'Statement Token',
		name: 'statementToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['statement'],
				operation: ['get', 'getLineItems'],
			},
		},
		description: 'The unique token identifying the statement',
	},

	// ----------------------------------
	//         statement: getByAccount
	// ----------------------------------
	{
		displayName: 'Account Token',
		name: 'accountToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['statement'],
				operation: ['getByAccount'],
			},
		},
		description: 'The account token to get statements for',
	},

	// ----------------------------------
	//         statement: list, getByAccount
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['statement'],
				operation: ['list', 'getByAccount', 'getLineItems'],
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
				resource: ['statement'],
				operation: ['list', 'getByAccount', 'getLineItems'],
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
				resource: ['statement'],
				operation: ['list', 'getByAccount'],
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
			{
				displayName: 'Include Initial Statements',
				name: 'include_initial_statements',
				type: 'boolean',
				default: false,
				description: 'Whether to include initial statements',
			},
		],
	},
];

export async function executeStatement(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'get') {
		const statementToken = this.getNodeParameter('statementToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.STATEMENTS}/${statementToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.include_initial_statements !== undefined) {
			qs.include_initial_statements = filters.include_initial_statements;
		}

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				API_PATHS.STATEMENTS,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				API_PATHS.STATEMENTS,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'getLineItems') {
		const statementToken = this.getNodeParameter('statementToken', i) as string;
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;

		const qs: IDataObject = {};

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				`${API_PATHS.STATEMENTS}/${statementToken}/line_items`,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				`${API_PATHS.STATEMENTS}/${statementToken}/line_items`,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'getByAccount') {
		const accountToken = this.getNodeParameter('accountToken', i) as string;
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.begin) qs.begin = filters.begin;
		if (filters.end) qs.end = filters.end;
		if (filters.include_initial_statements !== undefined) {
			qs.include_initial_statements = filters.include_initial_statements;
		}

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				`${API_PATHS.ACCOUNTS}/${accountToken}/statements`,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				`${API_PATHS.ACCOUNTS}/${accountToken}/statements`,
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
