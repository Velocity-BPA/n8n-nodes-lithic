/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 *
 * [Velocity BPA Licensing Notice]
 * This n8n node is licensed under the Business Source License 1.1 (BSL 1.1).
 * Use of this node by for-profit organizations in production environments
 * requires a commercial license from Velocity BPA.
 * For licensing information, visit https://velobpa.com/licensing or contact licensing@velobpa.com.
 */

import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';

// Import resource operations and fields
import {
	cardOperations,
	cardFields,
	executeCard,
} from './actions/card';

import {
	cardProgramOperations,
	cardProgramFields,
	executeCardProgram,
} from './actions/cardProgram';

import {
	accountOperations,
	accountFields,
	executeAccount,
} from './actions/account';

import {
	accountHolderOperations,
	accountHolderFields,
	executeAccountHolder,
} from './actions/accountHolder';

import {
	transactionOperations,
	transactionFields,
	executeTransaction,
} from './actions/transaction';

import {
	authorizationOperations,
	authorizationFields,
	executeAuthorization,
} from './actions/authorization';

import {
	paymentOperations,
	paymentFields,
	executePayment,
} from './actions/payment';

import {
	transferOperations,
	transferFields,
	executeTransfer,
} from './actions/transfer';

import {
	balanceOperations,
	balanceFields,
	executeBalance,
} from './actions/balance';

import {
	financialAccountOperations,
	financialAccountFields,
	executeFinancialAccount,
} from './actions/financialAccount';

import {
	externalBankAccountOperations,
	externalBankAccountFields,
	executeExternalBankAccount,
} from './actions/externalBankAccount';

import {
	bookTransferOperations,
	bookTransferFields,
	executeBookTransfer,
} from './actions/bookTransfer';

import {
	statementOperations,
	statementFields,
	executeStatement,
} from './actions/statement';

import {
	disputeOperations,
	disputeFields,
	executeDispute,
} from './actions/dispute';

import {
	authRuleOperations,
	authRuleFields,
	executeAuthRule,
} from './actions/authRule';

import {
	velocityLimitOperations,
	velocityLimitFields,
	executeVelocityLimit,
} from './actions/velocityLimit';

import {
	tokenOperations,
	tokenFields,
	executeToken,
} from './actions/token';

import {
	digitalWalletOperations,
	digitalWalletFields,
	executeDigitalWallet,
} from './actions/digitalWallet';

import {
	threeDsOperations,
	threeDsFields,
	executeThreeDs,
} from './actions/threeDs';

import {
	eventOperations,
	eventFields,
	executeEvent,
} from './actions/event';

import {
	webhookOperations,
	webhookFields,
	executeWebhook,
} from './actions/webhook';

import {
	reportOperations,
	reportFields,
	executeReport,
} from './actions/report';

import {
	tokenizationDecisioningOperations,
	tokenizationDecisioningFields,
	executeTokenizationDecisioning,
} from './actions/tokenizationDecisioning';

import {
	responderEndpointOperations,
	responderEndpointFields,
	executeResponderEndpoint,
} from './actions/responderEndpoint';

import {
	utilityOperations,
	utilityFields,
	executeUtility,
} from './actions/utility';

// Log licensing notice on load
console.warn(`
[Velocity BPA Licensing Notice]
This n8n node is licensed under the Business Source License 1.1 (BSL 1.1).
Use of this node by for-profit organizations in production environments requires a commercial license from Velocity BPA.
For licensing information, visit https://velobpa.com/licensing or contact licensing@velobpa.com.
`);

export class Lithic implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Lithic',
		name: 'lithic',
		icon: 'file:lithic.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Lithic card issuing platform API',
		defaults: {
			name: 'Lithic',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'lithicApi',
				required: true,
			},
		],
		properties: [
			// Resource selector
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Account',
						value: 'account',
						description: 'Manage funding accounts',
					},
					{
						name: 'Account Holder',
						value: 'accountHolder',
						description: 'Manage account holders (individuals and businesses)',
					},
					{
						name: 'Auth Rule',
						value: 'authRule',
						description: 'Manage authorization rules',
					},
					{
						name: 'Authorization',
						value: 'authorization',
						description: 'Manage transaction authorizations',
					},
					{
						name: 'Balance',
						value: 'balance',
						description: 'Query account balances',
					},
					{
						name: 'Book Transfer',
						value: 'bookTransfer',
						description: 'Manage internal fund transfers',
					},
					{
						name: 'Card',
						value: 'card',
						description: 'Manage physical and virtual cards',
					},
					{
						name: 'Card Program',
						value: 'cardProgram',
						description: 'Manage card programs',
					},
					{
						name: 'Digital Wallet',
						value: 'digitalWallet',
						description: 'Manage digital wallet provisioning',
					},
					{
						name: 'Dispute',
						value: 'dispute',
						description: 'Manage transaction disputes',
					},
					{
						name: 'Event',
						value: 'event',
						description: 'Manage webhook events',
					},
					{
						name: 'External Bank Account',
						value: 'externalBankAccount',
						description: 'Manage external bank accounts',
					},
					{
						name: 'Financial Account',
						value: 'financialAccount',
						description: 'Manage financial accounts',
					},
					{
						name: 'Payment',
						value: 'payment',
						description: 'Manage ACH payments',
					},
					{
						name: 'Report',
						value: 'report',
						description: 'Access settlement reports',
					},
					{
						name: 'Responder Endpoint',
						value: 'responderEndpoint',
						description: 'Manage real-time decisioning endpoints',
					},
					{
						name: 'Statement',
						value: 'statement',
						description: 'Access account statements',
					},
					{
						name: 'Three DS',
						value: 'threeDs',
						description: 'Manage 3D Secure authentication',
					},
					{
						name: 'Token',
						value: 'token',
						description: 'Manage digital wallet tokens',
					},
					{
						name: 'Tokenization Decisioning',
						value: 'tokenizationDecisioning',
						description: 'Manage tokenization decisioning secrets',
					},
					{
						name: 'Transaction',
						value: 'transaction',
						description: 'Query and simulate transactions',
					},
					{
						name: 'Transfer',
						value: 'transfer',
						description: 'Manage fund transfers',
					},
					{
						name: 'Utility',
						value: 'utility',
						description: 'Utility operations and API status',
					},
					{
						name: 'Velocity Limit',
						value: 'velocityLimit',
						description: 'Manage spending velocity limits',
					},
					{
						name: 'Webhook',
						value: 'webhook',
						description: 'Manage webhook subscriptions',
					},
				],
				default: 'card',
			},
			// Operations for each resource
			...cardOperations,
			...cardProgramOperations,
			...accountOperations,
			...accountHolderOperations,
			...transactionOperations,
			...authorizationOperations,
			...paymentOperations,
			...transferOperations,
			...balanceOperations,
			...financialAccountOperations,
			...externalBankAccountOperations,
			...bookTransferOperations,
			...statementOperations,
			...disputeOperations,
			...authRuleOperations,
			...velocityLimitOperations,
			...tokenOperations,
			...digitalWalletOperations,
			...threeDsOperations,
			...eventOperations,
			...webhookOperations,
			...reportOperations,
			...tokenizationDecisioningOperations,
			...responderEndpointOperations,
			...utilityOperations,
			// Fields for each resource
			...cardFields,
			...cardProgramFields,
			...accountFields,
			...accountHolderFields,
			...transactionFields,
			...authorizationFields,
			...paymentFields,
			...transferFields,
			...balanceFields,
			...financialAccountFields,
			...externalBankAccountFields,
			...bookTransferFields,
			...statementFields,
			...disputeFields,
			...authRuleFields,
			...velocityLimitFields,
			...tokenFields,
			...digitalWalletFields,
			...threeDsFields,
			...eventFields,
			...webhookFields,
			...reportFields,
			...tokenizationDecisioningFields,
			...responderEndpointFields,
			...utilityFields,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const resource = this.getNodeParameter('resource', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				let result: INodeExecutionData[] = [];

				switch (resource) {
					case 'card':
						result = await executeCard.call(this, i);
						break;
					case 'cardProgram':
						result = await executeCardProgram.call(this, i);
						break;
					case 'account':
						result = await executeAccount.call(this, i);
						break;
					case 'accountHolder':
						result = await executeAccountHolder.call(this, i);
						break;
					case 'transaction':
						result = await executeTransaction.call(this, i);
						break;
					case 'authorization':
						result = await executeAuthorization.call(this, i);
						break;
					case 'payment':
						result = await executePayment.call(this, i);
						break;
					case 'transfer':
						result = await executeTransfer.call(this, i);
						break;
					case 'balance':
						result = await executeBalance.call(this, i);
						break;
					case 'financialAccount':
						result = await executeFinancialAccount.call(this, i);
						break;
					case 'externalBankAccount':
						result = await executeExternalBankAccount.call(this, i);
						break;
					case 'bookTransfer':
						result = await executeBookTransfer.call(this, i);
						break;
					case 'statement':
						result = await executeStatement.call(this, i);
						break;
					case 'dispute':
						result = await executeDispute.call(this, i);
						break;
					case 'authRule':
						result = await executeAuthRule.call(this, i);
						break;
					case 'velocityLimit':
						result = await executeVelocityLimit.call(this, i);
						break;
					case 'token':
						result = await executeToken.call(this, i);
						break;
					case 'digitalWallet':
						result = await executeDigitalWallet.call(this, i);
						break;
					case 'threeDs':
						result = await executeThreeDs.call(this, i);
						break;
					case 'event':
						result = await executeEvent.call(this, i);
						break;
					case 'webhook':
						result = await executeWebhook.call(this, i);
						break;
					case 'report':
						result = await executeReport.call(this, i);
						break;
					case 'tokenizationDecisioning':
						result = await executeTokenizationDecisioning.call(this, i);
						break;
					case 'responderEndpoint':
						result = await executeResponderEndpoint.call(this, i);
						break;
					case 'utility':
						result = await executeUtility.call(this, i);
						break;
					default:
						throw new Error(`Unknown resource: ${resource}`);
				}

				returnData.push(...result);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: (error as Error).message,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}
}
