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
	IHookFunctions,
	IWebhookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookResponseData,
	IDataObject,
} from 'n8n-workflow';

import { verifyWebhookSignature } from './transport/webhookHandler';
import { lithicApiRequest, withIdempotency } from './transport/lithicClient';
import { EVENT_TYPE_OPTIONS } from './constants/eventTypes';

export class LithicTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Lithic Trigger',
		name: 'lithicTrigger',
		icon: 'file:lithic.svg',
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["eventType"]}}',
		description: 'Starts the workflow when Lithic events occur',
		defaults: {
			name: 'Lithic Trigger',
		},
		inputs: [],
		outputs: ['main'],
		credentials: [
			{
				name: 'lithicApi',
				required: true,
			},
			{
				name: 'lithicWebhook',
				required: false,
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Event Category',
				name: 'eventCategory',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'All Events',
						value: 'all',
						description: 'Receive all event types',
					},
					{
						name: 'Account',
						value: 'account',
						description: 'Account-related events',
					},
					{
						name: 'Account Holder',
						value: 'accountHolder',
						description: 'Account holder and KYC events',
					},
					{
						name: 'Card',
						value: 'card',
						description: 'Card lifecycle events',
					},
					{
						name: 'Digital Wallet',
						value: 'digitalWallet',
						description: 'Digital wallet and tokenization events',
					},
					{
						name: 'Dispute',
						value: 'dispute',
						description: 'Dispute events',
					},
					{
						name: 'Payment',
						value: 'payment',
						description: 'Payment events',
					},
					{
						name: 'Settlement',
						value: 'settlement',
						description: 'Settlement report events',
					},
					{
						name: 'Three DS',
						value: 'threeDs',
						description: '3D Secure authentication events',
					},
					{
						name: 'Transaction',
						value: 'transaction',
						description: 'Transaction events',
					},
					{
						name: 'Transfer',
						value: 'transfer',
						description: 'Transfer events',
					},
				],
				default: 'all',
				description: 'Category of events to listen for',
			},
			{
				displayName: 'Event Types',
				name: 'eventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['all'],
					},
				},
				options: EVENT_TYPE_OPTIONS,
				default: [],
				description: 'Specific event types to filter (leave empty for all)',
			},
			{
				displayName: 'Card Event Types',
				name: 'cardEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['card'],
					},
				},
				options: [
					{ name: 'Card Created', value: 'card.created' },
					{ name: 'Card Shipped', value: 'card.shipped' },
					{ name: 'Card Converted', value: 'card.converted' },
				],
				default: [],
				description: 'Card events to filter',
			},
			{
				displayName: 'Account Event Types',
				name: 'accountEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['account'],
					},
				},
				options: [
					{ name: 'Account Holder Created', value: 'account_holder.created' },
					{ name: 'Account Holder Updated', value: 'account_holder.updated' },
					{ name: 'Account Holder Verification', value: 'account_holder.verification' },
				],
				default: [],
				description: 'Account events to filter',
			},
			{
				displayName: 'Account Holder Event Types',
				name: 'accountHolderEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['accountHolder'],
					},
				},
				options: [
					{ name: 'Account Holder Created', value: 'account_holder.created' },
					{ name: 'Account Holder Updated', value: 'account_holder.updated' },
					{ name: 'Account Holder Verification', value: 'account_holder.verification' },
				],
				default: [],
				description: 'Account holder events to filter',
			},
			{
				displayName: 'Transaction Event Types',
				name: 'transactionEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['transaction'],
					},
				},
				options: [
					{ name: 'Authorization Created', value: 'authorization.created' },
					{ name: 'Authorization Updated', value: 'authorization.updated' },
					{ name: 'Authorization Advice Created', value: 'authorization_advice.created' },
					{ name: 'Authorization Advice Updated', value: 'authorization_advice.updated' },
					{ name: 'Balance Inquiry Created', value: 'balance_inquiry.created' },
					{ name: 'Balance Inquiry Updated', value: 'balance_inquiry.updated' },
					{ name: 'Clearing Created', value: 'clearing.created' },
					{ name: 'Clearing Updated', value: 'clearing.updated' },
					{ name: 'Financial Authorization Created', value: 'financial_authorization.created' },
					{ name: 'Financial Authorization Updated', value: 'financial_authorization.updated' },
					{ name: 'Return Created', value: 'return.created' },
					{ name: 'Return Updated', value: 'return.updated' },
					{ name: 'Void Created', value: 'void.created' },
					{ name: 'Void Updated', value: 'void.updated' },
				],
				default: [],
				description: 'Transaction events to filter',
			},
			{
				displayName: 'Payment Event Types',
				name: 'paymentEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['payment'],
					},
				},
				options: [
					{ name: 'Payment Created', value: 'payment.created' },
					{ name: 'Payment Updated', value: 'payment.updated' },
				],
				default: [],
				description: 'Payment events to filter',
			},
			{
				displayName: 'Transfer Event Types',
				name: 'transferEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['transfer'],
					},
				},
				options: [
					{ name: 'Transfer Created', value: 'transfer.created' },
					{ name: 'Transfer Updated', value: 'transfer.updated' },
				],
				default: [],
				description: 'Transfer events to filter',
			},
			{
				displayName: 'Digital Wallet Event Types',
				name: 'digitalWalletEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['digitalWallet'],
					},
				},
				options: [
					{ name: 'Tokenization Result', value: 'tokenization.result' },
					{ name: 'Token Approved Notification', value: 'tokenization.approval_request' },
				],
				default: [],
				description: 'Digital wallet events to filter',
			},
			{
				displayName: 'Three DS Event Types',
				name: 'threeDsEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['threeDs'],
					},
				},
				options: [
					{ name: '3DS Authentication Created', value: 'three_ds_authentication.created' },
				],
				default: [],
				description: '3D Secure events to filter',
			},
			{
				displayName: 'Dispute Event Types',
				name: 'disputeEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['dispute'],
					},
				},
				options: [
					{ name: 'Dispute Updated', value: 'dispute.updated' },
				],
				default: [],
				description: 'Dispute events to filter',
			},
			{
				displayName: 'Settlement Event Types',
				name: 'settlementEventTypes',
				type: 'multiOptions',
				displayOptions: {
					show: {
						eventCategory: ['settlement'],
					},
				},
				options: [
					{ name: 'Settlement Report Updated', value: 'settlement_report.updated' },
				],
				default: [],
				description: 'Settlement events to filter',
			},
			{
				displayName: 'Verify Webhook Signature',
				name: 'verifySignature',
				type: 'boolean',
				default: true,
				description: 'Whether to verify the webhook signature (requires webhook credentials)',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				options: [
					{
						displayName: 'Auto Register Webhook',
						name: 'autoRegister',
						type: 'boolean',
						default: false,
						description: 'Whether to automatically register this webhook URL with Lithic',
					},
					{
						displayName: 'Webhook Description',
						name: 'webhookDescription',
						type: 'string',
						default: 'n8n webhook',
						description: 'Description for the webhook when auto-registering',
					},
				],
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default');
				const options = this.getNodeParameter('options', {}) as IDataObject;

				if (!options.autoRegister) {
					// If not auto-registering, assume webhook is manually configured
					return true;
				}

				try {
					// List existing webhooks to check if this URL is registered
					const response = await lithicApiRequest(this, {
						method: 'GET',
						endpoint: '/v1/event_subscriptions',
					});

					const subscriptions = (response.data as IDataObject[]) || [];
					return subscriptions.some((sub: IDataObject) => sub.url === webhookUrl);
				} catch {
					return false;
				}
			},
			async create(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default');
				const options = this.getNodeParameter('options', {}) as IDataObject;
				const eventCategory = this.getNodeParameter('eventCategory') as string;

				if (!options.autoRegister) {
					// Not auto-registering, return true to indicate "created" (manual setup)
					return true;
				}

				// Determine event types to subscribe to
				let eventTypes: string[] = [];

				if (eventCategory === 'all') {
					const selectedTypes = this.getNodeParameter('eventTypes', []) as string[];
					eventTypes = selectedTypes.length > 0 ? selectedTypes : [];
				} else {
					const categoryEventTypesMap: Record<string, string> = {
						card: 'cardEventTypes',
						account: 'accountEventTypes',
						accountHolder: 'accountHolderEventTypes',
						transaction: 'transactionEventTypes',
						payment: 'paymentEventTypes',
						transfer: 'transferEventTypes',
						digitalWallet: 'digitalWalletEventTypes',
						threeDs: 'threeDsEventTypes',
						dispute: 'disputeEventTypes',
						settlement: 'settlementEventTypes',
					};

					const paramName = categoryEventTypesMap[eventCategory];
					if (paramName) {
						eventTypes = this.getNodeParameter(paramName, []) as string[];
					}
				}

				const body: IDataObject = {
					url: webhookUrl,
					description: options.webhookDescription || 'n8n webhook',
				};

				if (eventTypes.length > 0) {
					body.event_types = eventTypes;
				}

				try {
					const response = await lithicApiRequest(this, {
						method: 'POST',
						endpoint: '/v1/event_subscriptions',
						body,
						headers: withIdempotency(),
					});

					// Store the webhook token for later deletion
					const webhookData = this.getWorkflowStaticData('node');
					webhookData.webhookToken = response.token;

					return true;
				} catch (error) {
					console.error('Failed to create Lithic webhook:', error);
					return false;
				}
			},
			async delete(this: IHookFunctions): Promise<boolean> {
				const options = this.getNodeParameter('options', {}) as IDataObject;

				if (!options.autoRegister) {
					return true;
				}

				const webhookData = this.getWorkflowStaticData('node');
				const webhookToken = webhookData.webhookToken as string;

				if (!webhookToken) {
					return true;
				}

				try {
					await lithicApiRequest(this, {
						method: 'DELETE',
						endpoint: `/v1/event_subscriptions/${webhookToken}`,
					});

					delete webhookData.webhookToken;
					return true;
				} catch {
					return false;
				}
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const body = this.getBodyData() as IDataObject;
		const headers = this.getHeaderData() as IDataObject;

		const verifySignature = this.getNodeParameter('verifySignature') as boolean;

		// Verify webhook signature if enabled
		if (verifySignature) {
			const signature = headers['webhook-signature'] as string;
			const webhookId = headers['webhook-id'] as string;
			const webhookTimestamp = headers['webhook-timestamp'] as string;

			if (signature) {
				try {
					const credentials = await this.getCredentials('lithicWebhook');
					const webhookSecret = credentials?.webhookSecret as string;

					if (webhookSecret) {
						const rawBody = JSON.stringify(body);
						const isValid = verifyWebhookSignature(
							rawBody,
							signature,
							webhookSecret,
							webhookId,
							webhookTimestamp,
						);

						if (!isValid) {
							return {
								webhookResponse: {
									status: 401,
									body: { error: 'Invalid webhook signature' },
								},
							};
						}
					}
				} catch (error) {
					console.warn('Could not verify webhook signature:', error);
				}
			}
		}

		// Extract event type from payload
		const eventType = body.event_type as string;

		// Filter by event category and type
		const eventCategory = this.getNodeParameter('eventCategory') as string;

		if (eventCategory !== 'all') {
			// Get the appropriate event types parameter
			const categoryEventTypesMap: Record<string, string> = {
				card: 'cardEventTypes',
				account: 'accountEventTypes',
				accountHolder: 'accountHolderEventTypes',
				transaction: 'transactionEventTypes',
				payment: 'paymentEventTypes',
				transfer: 'transferEventTypes',
				digitalWallet: 'digitalWalletEventTypes',
				threeDs: 'threeDsEventTypes',
				dispute: 'disputeEventTypes',
				settlement: 'settlementEventTypes',
			};

			const paramName = categoryEventTypesMap[eventCategory];
			if (paramName) {
				const selectedTypes = this.getNodeParameter(paramName, []) as string[];
				if (selectedTypes.length > 0 && !selectedTypes.includes(eventType)) {
					// Event type doesn't match filter, acknowledge but don't process
					return {
						webhookResponse: {
							status: 200,
							body: { received: true, filtered: true },
						},
					};
				}
			}
		} else {
			// Check against selected event types for "all" category
			const selectedTypes = this.getNodeParameter('eventTypes', []) as string[];
			if (selectedTypes.length > 0 && !selectedTypes.includes(eventType)) {
				return {
					webhookResponse: {
						status: 200,
						body: { received: true, filtered: true },
					},
				};
			}
		}

		// Return the webhook data
		return {
			workflowData: [
				this.helpers.returnJsonArray({
					...body,
					_webhookHeaders: headers,
					_receivedAt: new Date().toISOString(),
				}),
			],
		};
	}
}
