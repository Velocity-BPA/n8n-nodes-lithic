/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import type { INodeProperties, IExecuteFunctions, IDataObject, INodeExecutionData } from 'n8n-workflow';
import { lithicApiRequest, lithicApiRequestAllItems } from '../../transport/lithicClient';

export const cardProgramOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['cardProgram'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get a card program by token',
				action: 'Get a card program',
			},
			{
				name: 'Get Many',
				value: 'getMany',
				description: 'List all card programs',
				action: 'Get many card programs',
			},
			{
				name: 'Get Spend Limits',
				value: 'getSpendLimits',
				description: 'Get spend limits for a card program',
				action: 'Get card program spend limits',
			},
			{
				name: 'Update Spend Limits',
				value: 'updateSpendLimits',
				description: 'Update spend limits for a card program',
				action: 'Update card program spend limits',
			},
			{
				name: 'Get Stats',
				value: 'getStats',
				description: 'Get statistics for a card program',
				action: 'Get card program stats',
			},
		],
		default: 'getMany',
	},
];

export const cardProgramFields: INodeProperties[] = [
	// ----------------------------------
	//         cardProgram: get
	// ----------------------------------
	{
		displayName: 'Card Program Token',
		name: 'cardProgramToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['cardProgram'],
				operation: ['get', 'getSpendLimits', 'updateSpendLimits', 'getStats'],
			},
		},
		description: 'Unique identifier for the card program',
	},

	// ----------------------------------
	//         cardProgram: getMany
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['cardProgram'],
				operation: ['getMany'],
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
				resource: ['cardProgram'],
				operation: ['getMany'],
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

	// ----------------------------------
	//         cardProgram: updateSpendLimits
	// ----------------------------------
	{
		displayName: 'Spend Limit',
		name: 'spendLimit',
		type: 'number',
		required: true,
		default: 0,
		displayOptions: {
			show: {
				resource: ['cardProgram'],
				operation: ['updateSpendLimits'],
			},
		},
		description: 'Spend limit amount in cents',
	},
	{
		displayName: 'Spend Limit Duration',
		name: 'spendLimitDuration',
		type: 'options',
		required: true,
		displayOptions: {
			show: {
				resource: ['cardProgram'],
				operation: ['updateSpendLimits'],
			},
		},
		options: [
			{ name: 'Daily', value: 'DAILY' },
			{ name: 'Monthly', value: 'MONTHLY' },
			{ name: 'Transaction', value: 'TRANSACTION' },
			{ name: 'Annually', value: 'ANNUALLY' },
			{ name: 'Forever', value: 'FOREVER' },
		],
		default: 'MONTHLY',
		description: 'Duration period for the spend limit',
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['cardProgram'],
				operation: ['updateSpendLimits'],
			},
		},
		options: [
			{
				displayName: 'Spend Velocity',
				name: 'spendVelocity',
				type: 'json',
				default: '{}',
				description: 'Velocity-based spend limits configuration',
			},
		],
	},

	// ----------------------------------
	//         cardProgram: getStats
	// ----------------------------------
	{
		displayName: 'Options',
		name: 'options',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: {
				resource: ['cardProgram'],
				operation: ['getStats'],
			},
		},
		options: [
			{
				displayName: 'Start Date',
				name: 'startDate',
				type: 'dateTime',
				default: '',
				description: 'Start date for statistics period',
			},
			{
				displayName: 'End Date',
				name: 'endDate',
				type: 'dateTime',
				default: '',
				description: 'End date for statistics period',
			},
		],
	},
];

export async function executeCardProgram(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[];

	if (operation === 'get') {
		const cardProgramToken = this.getNodeParameter('cardProgramToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/card_programs/${cardProgramToken}`);
	} else if (operation === 'getMany') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(this, 'GET', '/card_programs', {});
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			responseData = await lithicApiRequest(this, 'GET', '/card_programs', {}, { page_size: limit });
			responseData = (responseData as IDataObject).data as IDataObject[];
		}
	} else if (operation === 'getSpendLimits') {
		const cardProgramToken = this.getNodeParameter('cardProgramToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/card_programs/${cardProgramToken}/spend_limits`);
	} else if (operation === 'updateSpendLimits') {
		const cardProgramToken = this.getNodeParameter('cardProgramToken', i) as string;
		const spendLimit = this.getNodeParameter('spendLimit', i) as number;
		const spendLimitDuration = this.getNodeParameter('spendLimitDuration', i) as string;
		const additionalFields = this.getNodeParameter('additionalFields', i) as IDataObject;

		const body: IDataObject = {
			spend_limit: spendLimit,
			spend_limit_duration: spendLimitDuration,
		};

		if (additionalFields.spendVelocity) {
			body.spend_velocity = JSON.parse(additionalFields.spendVelocity as string);
		}

		responseData = await lithicApiRequest(this, 'PATCH', `/card_programs/${cardProgramToken}/spend_limits`, body);
	} else if (operation === 'getStats') {
		const cardProgramToken = this.getNodeParameter('cardProgramToken', i) as string;
		const options = this.getNodeParameter('options', i) as IDataObject;

		const qs: IDataObject = {};
		if (options.startDate) {
			qs.start_date = options.startDate;
		}
		if (options.endDate) {
			qs.end_date = options.endDate;
		}

		responseData = await lithicApiRequest(this, 'GET', `/card_programs/${cardProgramToken}/stats`, {}, qs);
	} else {
		throw new Error(`Unknown operation: ${operation}`);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
