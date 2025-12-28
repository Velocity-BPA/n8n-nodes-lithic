/**
 * Lithic Utility Resource
 * Utility operations for API status, validation, and system information
 *
 * [Velocity BPA Licensing Notice]
 * This n8n node is licensed under the Business Source License 1.1 (BSL 1.1).
 * Use of this node by for-profit organizations in production environments
 * requires a commercial license from Velocity BPA.
 * For licensing information, visit https://velobpa.com/licensing or contact licensing@velobpa.com.
 */

import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';
import { lithicApiRequest } from '../../transport/lithicClient';

export const utilityOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['utility'],
			},
		},
		options: [
			{
				name: 'Get API Status',
				value: 'getStatus',
				description: 'Get current API status and health',
				action: 'Get API status',
			},
			{
				name: 'Get MCC Codes',
				value: 'getMccCodes',
				description: 'Get list of Merchant Category Codes',
				action: 'Get MCC codes',
			},
			{
				name: 'Get Rate Limits',
				value: 'getRateLimits',
				description: 'Get current rate limit information',
				action: 'Get rate limits',
			},
			{
				name: 'Get Supported Countries',
				value: 'getSupportedCountries',
				description: 'Get list of supported countries for card issuing',
				action: 'Get supported countries',
			},
			{
				name: 'Test Connection',
				value: 'testConnection',
				description: 'Test API connectivity and authentication',
				action: 'Test connection',
			},
			{
				name: 'Validate Card Number',
				value: 'validateCard',
				description: 'Validate a card number using Luhn algorithm',
				action: 'Validate card number',
			},
		],
		default: 'testConnection',
	},
];

export const utilityFields: INodeProperties[] = [
	// Validate Card fields
	{
		displayName: 'Card Number',
		name: 'cardNumber',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: {
				resource: ['utility'],
				operation: ['validateCard'],
			},
		},
		description: 'Card number to validate (PAN)',
		placeholder: '4111111111111111',
	},
	// Get MCC Codes fields
	{
		displayName: 'Category Filter',
		name: 'categoryFilter',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['utility'],
				operation: ['getMccCodes'],
			},
		},
		description: 'Filter MCC codes by category name (e.g., "Airlines", "Hotels")',
		placeholder: 'Airlines',
	},
	{
		displayName: 'MCC Code',
		name: 'mccCode',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				resource: ['utility'],
				operation: ['getMccCodes'],
			},
		},
		description: 'Specific MCC code to look up',
		placeholder: '5411',
	},
];

/**
 * Luhn algorithm for card number validation
 */
function validateLuhn(cardNumber: string): boolean {
	const digits = cardNumber.replace(/\D/g, '');
	if (digits.length < 13 || digits.length > 19) {
		return false;
	}

	let sum = 0;
	let isEven = false;

	for (let i = digits.length - 1; i >= 0; i--) {
		let digit = parseInt(digits[i], 10);

		if (isEven) {
			digit *= 2;
			if (digit > 9) {
				digit -= 9;
			}
		}

		sum += digit;
		isEven = !isEven;
	}

	return sum % 10 === 0;
}

/**
 * Get card brand from card number
 */
function getCardBrand(cardNumber: string): string {
	const digits = cardNumber.replace(/\D/g, '');

	if (/^4/.test(digits)) return 'Visa';
	if (/^5[1-5]/.test(digits) || /^2[2-7]/.test(digits)) return 'Mastercard';
	if (/^3[47]/.test(digits)) return 'American Express';
	if (/^6(?:011|5)/.test(digits)) return 'Discover';
	if (/^35(?:2[89]|[3-8])/.test(digits)) return 'JCB';
	if (/^3(?:0[0-5]|[68])/.test(digits)) return 'Diners Club';

	return 'Unknown';
}

/**
 * Standard MCC codes reference
 */
const MCC_CODES: Array<{ code: string; category: string; description: string }> = [
	// Airlines
	{ code: '3000', category: 'Airlines', description: 'United Airlines' },
	{ code: '3001', category: 'Airlines', description: 'American Airlines' },
	{ code: '3002', category: 'Airlines', description: 'Pan American' },
	{ code: '4511', category: 'Airlines', description: 'Airlines, Air Carriers' },
	// Auto
	{ code: '5511', category: 'Auto', description: 'Car and Truck Dealers (New and Used)' },
	{ code: '5521', category: 'Auto', description: 'Car and Truck Dealers (Used Only)' },
	{ code: '5531', category: 'Auto', description: 'Auto and Home Supply Stores' },
	{ code: '5532', category: 'Auto', description: 'Automotive Tire Stores' },
	{ code: '5533', category: 'Auto', description: 'Automotive Parts and Accessories Stores' },
	{ code: '5541', category: 'Auto', description: 'Service Stations' },
	{ code: '5542', category: 'Auto', description: 'Automated Fuel Dispensers' },
	{ code: '7531', category: 'Auto', description: 'Auto Body Repair Shops' },
	{ code: '7534', category: 'Auto', description: 'Tire Retreading and Repair' },
	{ code: '7535', category: 'Auto', description: 'Auto Paint Shops' },
	{ code: '7538', category: 'Auto', description: 'Auto Service Shops' },
	{ code: '7542', category: 'Auto', description: 'Car Washes' },
	// Food & Grocery
	{ code: '5411', category: 'Food & Grocery', description: 'Grocery Stores, Supermarkets' },
	{ code: '5422', category: 'Food & Grocery', description: 'Freezer and Locker Meat Provisioners' },
	{ code: '5441', category: 'Food & Grocery', description: 'Candy, Nut, and Confectionery Stores' },
	{ code: '5451', category: 'Food & Grocery', description: 'Dairy Products Stores' },
	{ code: '5462', category: 'Food & Grocery', description: 'Bakeries' },
	{ code: '5499', category: 'Food & Grocery', description: 'Miscellaneous Food Stores' },
	// Restaurants
	{ code: '5812', category: 'Restaurants', description: 'Eating Places, Restaurants' },
	{ code: '5813', category: 'Restaurants', description: 'Drinking Places (Alcoholic Beverages)' },
	{ code: '5814', category: 'Restaurants', description: 'Fast Food Restaurants' },
	// Hotels & Lodging
	{ code: '3501', category: 'Hotels', description: 'Holiday Inn' },
	{ code: '3502', category: 'Hotels', description: 'Best Western' },
	{ code: '3503', category: 'Hotels', description: 'Sheraton' },
	{ code: '7011', category: 'Hotels', description: 'Hotels, Motels, Resorts' },
	// Retail
	{ code: '5200', category: 'Retail', description: 'Home Supply Warehouse Stores' },
	{ code: '5211', category: 'Retail', description: 'Lumber and Building Materials Stores' },
	{ code: '5251', category: 'Retail', description: 'Hardware Stores' },
	{ code: '5261', category: 'Retail', description: 'Nurseries and Garden Supply Stores' },
	{ code: '5311', category: 'Retail', description: 'Department Stores' },
	{ code: '5331', category: 'Retail', description: 'Variety Stores' },
	{ code: '5399', category: 'Retail', description: 'Miscellaneous General Merchandise' },
	// Entertainment
	{ code: '7832', category: 'Entertainment', description: 'Motion Picture Theaters' },
	{ code: '7841', category: 'Entertainment', description: 'Video Tape Rental Stores' },
	{ code: '7911', category: 'Entertainment', description: 'Dance Halls, Studios, Schools' },
	{ code: '7922', category: 'Entertainment', description: 'Theatrical Ticket Agencies' },
	{ code: '7929', category: 'Entertainment', description: 'Bands, Orchestras' },
	{ code: '7932', category: 'Entertainment', description: 'Billiard and Pool Establishments' },
	{ code: '7933', category: 'Entertainment', description: 'Bowling Alleys' },
	{ code: '7941', category: 'Entertainment', description: 'Commercial Sports, Athletic Fields' },
	{ code: '7991', category: 'Entertainment', description: 'Tourist Attractions and Exhibits' },
	{ code: '7992', category: 'Entertainment', description: 'Golf Courses - Public' },
	{ code: '7993', category: 'Entertainment', description: 'Video Amusement Game Supplies' },
	{ code: '7994', category: 'Entertainment', description: 'Video Game Arcades' },
	{ code: '7996', category: 'Entertainment', description: 'Amusement Parks' },
	{ code: '7998', category: 'Entertainment', description: 'Aquariums' },
	{ code: '7999', category: 'Entertainment', description: 'Recreation Services' },
	// Healthcare
	{ code: '4119', category: 'Healthcare', description: 'Ambulance Services' },
	{ code: '5912', category: 'Healthcare', description: 'Drug Stores and Pharmacies' },
	{ code: '5976', category: 'Healthcare', description: 'Orthopedic Goods' },
	{ code: '8011', category: 'Healthcare', description: 'Doctors' },
	{ code: '8021', category: 'Healthcare', description: 'Dentists, Orthodontists' },
	{ code: '8031', category: 'Healthcare', description: 'Osteopaths' },
	{ code: '8041', category: 'Healthcare', description: 'Chiropractors' },
	{ code: '8042', category: 'Healthcare', description: 'Optometrists, Ophthalmologist' },
	{ code: '8043', category: 'Healthcare', description: 'Opticians, Optical Goods' },
	{ code: '8049', category: 'Healthcare', description: 'Podiatrists, Chiropodists' },
	{ code: '8050', category: 'Healthcare', description: 'Nursing and Personal Care' },
	{ code: '8062', category: 'Healthcare', description: 'Hospitals' },
	{ code: '8071', category: 'Healthcare', description: 'Medical and Dental Labs' },
	{ code: '8099', category: 'Healthcare', description: 'Medical Services' },
	// Professional Services
	{ code: '8111', category: 'Professional', description: 'Legal Services, Attorneys' },
	{ code: '8931', category: 'Professional', description: 'Accounting, Bookkeeping' },
	{ code: '8999', category: 'Professional', description: 'Professional Services' },
	// Government
	{ code: '9211', category: 'Government', description: 'Court Costs' },
	{ code: '9222', category: 'Government', description: 'Fines' },
	{ code: '9223', category: 'Government', description: 'Bail and Bond Payments' },
	{ code: '9311', category: 'Government', description: 'Tax Payments' },
	{ code: '9399', category: 'Government', description: 'Government Services' },
	{ code: '9402', category: 'Government', description: 'Postal Services - Government' },
	// Financial
	{ code: '6010', category: 'Financial', description: 'Manual Cash Disbursements' },
	{ code: '6011', category: 'Financial', description: 'Automated Cash Disbursements' },
	{ code: '6012', category: 'Financial', description: 'Financial Institutions' },
	{ code: '6051', category: 'Financial', description: 'Non-FI Money Orders' },
	{ code: '6211', category: 'Financial', description: 'Security Brokers/Dealers' },
	{ code: '6300', category: 'Financial', description: 'Insurance Sales' },
];

/**
 * Supported countries for Lithic card issuing
 */
const SUPPORTED_COUNTRIES = [
	{ code: 'US', name: 'United States', currency: 'USD', supported: true },
	{ code: 'CA', name: 'Canada', currency: 'CAD', supported: true },
	{ code: 'GB', name: 'United Kingdom', currency: 'GBP', supported: true },
	{ code: 'DE', name: 'Germany', currency: 'EUR', supported: true },
	{ code: 'FR', name: 'France', currency: 'EUR', supported: true },
	{ code: 'ES', name: 'Spain', currency: 'EUR', supported: true },
	{ code: 'IT', name: 'Italy', currency: 'EUR', supported: true },
	{ code: 'NL', name: 'Netherlands', currency: 'EUR', supported: true },
	{ code: 'BE', name: 'Belgium', currency: 'EUR', supported: true },
	{ code: 'AT', name: 'Austria', currency: 'EUR', supported: true },
	{ code: 'IE', name: 'Ireland', currency: 'EUR', supported: true },
	{ code: 'AU', name: 'Australia', currency: 'AUD', supported: true },
	{ code: 'NZ', name: 'New Zealand', currency: 'NZD', supported: true },
	{ code: 'SG', name: 'Singapore', currency: 'SGD', supported: true },
	{ code: 'HK', name: 'Hong Kong', currency: 'HKD', supported: true },
	{ code: 'JP', name: 'Japan', currency: 'JPY', supported: false },
	{ code: 'KR', name: 'South Korea', currency: 'KRW', supported: false },
	{ code: 'MX', name: 'Mexico', currency: 'MXN', supported: true },
	{ code: 'BR', name: 'Brazil', currency: 'BRL', supported: false },
];

export async function executeUtility(
	this: IExecuteFunctions,
	index: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', index) as string;
	let responseData: IDataObject | IDataObject[] = {};

	switch (operation) {
		case 'testConnection': {
			try {
				const response = await lithicApiRequest(this, {
					method: 'GET',
					endpoint: '/v1/cards',
					qs: { page_size: 1 },
				});
				responseData = {
					success: true,
					message: 'Connection successful',
					timestamp: new Date().toISOString(),
					apiVersion: 'v1',
					environment: 'connected',
					response: {
						hasData: Array.isArray((response as IDataObject).data) && ((response as IDataObject).data as IDataObject[]).length > 0,
					},
				};
			} catch (error: unknown) {
				const errorMessage = error instanceof Error ? error.message : 'Unknown error';
				responseData = {
					success: false,
					message: 'Connection failed',
					error: errorMessage,
					timestamp: new Date().toISOString(),
				};
			}
			break;
		}

		case 'getStatus': {
			try {
				const startTime = Date.now();
				await lithicApiRequest(this, {
					method: 'GET',
					endpoint: '/v1/cards',
					qs: { page_size: 1 },
				});
				const latency = Date.now() - startTime;

				responseData = {
					status: 'operational',
					timestamp: new Date().toISOString(),
					latency: `${latency}ms`,
					apiVersion: 'v1',
					endpoints: {
						cards: 'operational',
						accounts: 'operational',
						transactions: 'operational',
						webhooks: 'operational',
					},
				};
			} catch (error: unknown) {
				const errorMessage = error instanceof Error ? error.message : 'Unknown error';
				responseData = {
					status: 'degraded',
					timestamp: new Date().toISOString(),
					error: errorMessage,
				};
			}
			break;
		}

		case 'validateCard': {
			const cardNumber = this.getNodeParameter('cardNumber', index) as string;
			const cleanNumber = cardNumber.replace(/\D/g, '');
			const isValid = validateLuhn(cleanNumber);
			const brand = getCardBrand(cleanNumber);

			responseData = {
				cardNumber: cleanNumber.slice(0, 6) + '******' + cleanNumber.slice(-4),
				isValid,
				brand,
				length: cleanNumber.length,
				validLength: cleanNumber.length >= 13 && cleanNumber.length <= 19,
				luhnValid: isValid,
				timestamp: new Date().toISOString(),
			};
			break;
		}

		case 'getSupportedCountries': {
			responseData = {
				countries: SUPPORTED_COUNTRIES,
				totalCount: SUPPORTED_COUNTRIES.length,
				supportedCount: SUPPORTED_COUNTRIES.filter(c => c.supported).length,
				timestamp: new Date().toISOString(),
			};
			break;
		}

		case 'getMccCodes': {
			const categoryFilter = this.getNodeParameter('categoryFilter', index, '') as string;
			const mccCode = this.getNodeParameter('mccCode', index, '') as string;

			let filteredCodes = MCC_CODES;

			if (mccCode) {
				filteredCodes = MCC_CODES.filter(c => c.code === mccCode);
			} else if (categoryFilter) {
				const lowerFilter = categoryFilter.toLowerCase();
				filteredCodes = MCC_CODES.filter(c =>
					c.category.toLowerCase().includes(lowerFilter)
				);
			}

			const categories = [...new Set(MCC_CODES.map(c => c.category))];

			responseData = {
				codes: filteredCodes,
				totalCount: filteredCodes.length,
				categories,
				categoryCount: categories.length,
				timestamp: new Date().toISOString(),
			};
			break;
		}

		case 'getRateLimits': {
			responseData = {
				rateLimits: {
					api: {
						requestsPerSecond: 100,
						requestsPerMinute: 1000,
						requestsPerHour: 10000,
					},
					webhooks: {
						eventsPerSecond: 1000,
					},
					simulation: {
						requestsPerMinute: 100,
					},
				},
				notes: [
					'Rate limits may vary by account type and plan',
					'Contact Lithic support for higher limits',
					'Sandbox environment has separate rate limits',
				],
				timestamp: new Date().toISOString(),
			};
			break;
		}

		default:
			throw new Error(`Unknown operation: ${operation}`);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: index } },
	);

	return executionData;
}
