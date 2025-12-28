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

export const authRuleOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['authRule'],
			},
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new auth rule',
				action: 'Create an auth rule',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get an auth rule by token',
				action: 'Get an auth rule',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update an auth rule',
				action: 'Update an auth rule',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete an auth rule',
				action: 'Delete an auth rule',
			},
			{
				name: 'List',
				value: 'list',
				description: 'List all auth rules',
				action: 'List auth rules',
			},
			{
				name: 'Apply',
				value: 'apply',
				description: 'Apply an auth rule to cards/accounts',
				action: 'Apply an auth rule',
			},
			{
				name: 'Remove',
				value: 'remove',
				description: 'Remove an auth rule from cards/accounts',
				action: 'Remove an auth rule',
			},
			{
				name: 'Get Report',
				value: 'getReport',
				description: 'Get auth rule performance report',
				action: 'Get auth rule report',
			},
			{
				name: 'Migrate V1 to V2',
				value: 'migrate',
				description: 'Migrate auth rules from V1 to V2',
				action: 'Migrate auth rules',
			},
		],
		default: 'list',
	},
];

export const authRuleFields: INodeProperties[] = [
	// ----------------------------------
	//         authRule: create
	// ----------------------------------
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['create'],
			},
		},
		description: 'Name of the auth rule',
	},
	{
		displayName: 'Rule Type',
		name: 'ruleType',
		type: 'options',
		required: true,
		options: [
			{ name: 'Conditional Block', value: 'CONDITIONAL_BLOCK' },
			{ name: 'Velocity Limit', value: 'VELOCITY_LIMIT' },
		],
		default: 'CONDITIONAL_BLOCK',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['create'],
			},
		},
		description: 'Type of auth rule',
	},
	{
		displayName: 'Conditions (JSON)',
		name: 'conditions',
		type: 'json',
		default: '[]',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['create'],
			},
		},
		description: 'JSON array of conditions for the rule',
	},
	{
		displayName: 'Apply To',
		name: 'applyTo',
		type: 'options',
		required: true,
		options: [
			{ name: 'Card Program', value: 'CARD_PROGRAM' },
			{ name: 'Account', value: 'ACCOUNT' },
			{ name: 'Card', value: 'CARD' },
		],
		default: 'CARD_PROGRAM',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['create'],
			},
		},
		description: 'Entity type to apply the rule to',
	},
	{
		displayName: 'Entity Tokens',
		name: 'entityTokens',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['create'],
			},
		},
		description: 'Comma-separated list of entity tokens to apply the rule to',
	},
	{
		displayName: 'Additional Options',
		name: 'additionalOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['create'],
			},
		},
		options: [
			{
				displayName: 'State',
				name: 'state',
				type: 'options',
				options: [
					{ name: 'Active', value: 'ACTIVE' },
					{ name: 'Inactive', value: 'INACTIVE' },
				],
				default: 'ACTIVE',
				description: 'State of the auth rule',
			},
		],
	},

	// ----------------------------------
	//         authRule: get, update, delete, getReport
	// ----------------------------------
	{
		displayName: 'Auth Rule Token',
		name: 'authRuleToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['get', 'update', 'delete', 'getReport'],
			},
		},
		description: 'The unique token identifying the auth rule',
	},

	// ----------------------------------
	//         authRule: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'New name for the auth rule',
			},
			{
				displayName: 'State',
				name: 'state',
				type: 'options',
				options: [
					{ name: 'Active', value: 'ACTIVE' },
					{ name: 'Inactive', value: 'INACTIVE' },
				],
				default: 'ACTIVE',
				description: 'New state for the auth rule',
			},
			{
				displayName: 'Conditions (JSON)',
				name: 'conditions',
				type: 'json',
				default: '[]',
				description: 'Updated JSON array of conditions',
			},
		],
	},

	// ----------------------------------
	//         authRule: apply, remove
	// ----------------------------------
	{
		displayName: 'Auth Rule Token',
		name: 'authRuleToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['apply', 'remove'],
			},
		},
		description: 'The auth rule token to apply/remove',
	},
	{
		displayName: 'Apply To Type',
		name: 'applyToType',
		type: 'options',
		required: true,
		options: [
			{ name: 'Card Program', value: 'card_program' },
			{ name: 'Account', value: 'account' },
			{ name: 'Card', value: 'card' },
		],
		default: 'card_program',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['apply', 'remove'],
			},
		},
		description: 'Entity type to apply/remove the rule',
	},
	{
		displayName: 'Entity Token',
		name: 'entityToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['apply', 'remove'],
			},
		},
		description: 'Token of the entity to apply/remove the rule',
	},

	// ----------------------------------
	//         authRule: list
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: {
				resource: ['authRule'],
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
				resource: ['authRule'],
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
				resource: ['authRule'],
				operation: ['list'],
			},
		},
		options: [
			{
				displayName: 'Card Program Token',
				name: 'card_program_token',
				type: 'string',
				default: '',
				description: 'Filter by card program token',
			},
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
		],
	},

	// ----------------------------------
	//         authRule: migrate
	// ----------------------------------
	{
		displayName: 'V1 Auth Rule Token',
		name: 'v1AuthRuleToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['authRule'],
				operation: ['migrate'],
			},
		},
		description: 'Token of the V1 auth rule to migrate',
	},
];

export async function executeAuthRule(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[] = {};

	if (operation === 'create') {
		const name = this.getNodeParameter('name', i) as string;
		const ruleType = this.getNodeParameter('ruleType', i) as string;
		const conditions = this.getNodeParameter('conditions', i) as string;
		const applyTo = this.getNodeParameter('applyTo', i) as string;
		const entityTokens = this.getNodeParameter('entityTokens', i) as string;
		const additionalOptions = this.getNodeParameter('additionalOptions', i, {}) as IDataObject;

		const body: IDataObject = {
			name,
			type: ruleType,
			parameters: {
				conditions: JSON.parse(conditions),
			},
		};

		// Set the appropriate token array based on applyTo type
		const tokenArray = entityTokens.split(',').map(t => t.trim());
		if (applyTo === 'CARD_PROGRAM') {
			body.card_tokens = [];
			body.account_tokens = [];
			body.program_level = true;
		} else if (applyTo === 'ACCOUNT') {
			body.account_tokens = tokenArray;
		} else if (applyTo === 'CARD') {
			body.card_tokens = tokenArray;
		}

		if (additionalOptions.state) body.state = additionalOptions.state;

		const headers = {
			'Idempotency-Key': generateIdempotencyKey(),
		};

		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.AUTH_RULES}/v2`,
			body,
			{},
			headers,
		);
	}

	if (operation === 'get') {
		const authRuleToken = this.getNodeParameter('authRuleToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.AUTH_RULES}/v2/${authRuleToken}`,
		);
	}

	if (operation === 'list') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;

		const qs: IDataObject = {};
		if (filters.card_program_token) qs.card_program_token = filters.card_program_token;
		if (filters.account_token) qs.account_token = filters.account_token;
		if (filters.card_token) qs.card_token = filters.card_token;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(
				this,
				'GET',
				`${API_PATHS.AUTH_RULES}/v2`,
				{},
				qs,
			);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			const response = await lithicApiRequest(
				this,
				'GET',
				`${API_PATHS.AUTH_RULES}/v2`,
				{},
				qs,
			);
			responseData = (response.data as IDataObject[]) || [];
		}
	}

	if (operation === 'update') {
		const authRuleToken = this.getNodeParameter('authRuleToken', i) as string;
		const updateFields = this.getNodeParameter('updateFields', i, {}) as IDataObject;

		const body: IDataObject = {};
		if (updateFields.name) body.name = updateFields.name;
		if (updateFields.state) body.state = updateFields.state;
		if (updateFields.conditions) {
			body.parameters = {
				conditions: JSON.parse(updateFields.conditions as string),
			};
		}

		responseData = await lithicApiRequest(
			this,
			'PATCH',
			`${API_PATHS.AUTH_RULES}/v2/${authRuleToken}`,
			body,
		);
	}

	if (operation === 'delete') {
		const authRuleToken = this.getNodeParameter('authRuleToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'DELETE',
			`${API_PATHS.AUTH_RULES}/v2/${authRuleToken}`,
		);
	}

	if (operation === 'apply') {
		const authRuleToken = this.getNodeParameter('authRuleToken', i) as string;
		const applyToType = this.getNodeParameter('applyToType', i) as string;
		const entityToken = this.getNodeParameter('entityToken', i) as string;

		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.AUTH_RULES}/v2/${authRuleToken}/apply`,
			{
				[`${applyToType}_tokens`]: [entityToken],
			},
		);
	}

	if (operation === 'remove') {
		const authRuleToken = this.getNodeParameter('authRuleToken', i) as string;
		const applyToType = this.getNodeParameter('applyToType', i) as string;
		const entityToken = this.getNodeParameter('entityToken', i) as string;

		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.AUTH_RULES}/v2/${authRuleToken}/remove`,
			{
				[`${applyToType}_tokens`]: [entityToken],
			},
		);
	}

	if (operation === 'getReport') {
		const authRuleToken = this.getNodeParameter('authRuleToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'GET',
			`${API_PATHS.AUTH_RULES}/v2/${authRuleToken}/report`,
		);
	}

	if (operation === 'migrate') {
		const v1AuthRuleToken = this.getNodeParameter('v1AuthRuleToken', i) as string;
		responseData = await lithicApiRequest(
			this,
			'POST',
			`${API_PATHS.AUTH_RULES}/v2/migrate`,
			{ auth_rule_token: v1AuthRuleToken },
		);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
