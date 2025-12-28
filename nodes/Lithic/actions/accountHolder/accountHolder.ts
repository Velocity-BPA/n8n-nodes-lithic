/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import type { INodeProperties, IExecuteFunctions, IDataObject, INodeExecutionData } from 'n8n-workflow';
import { lithicApiRequest, lithicApiRequestAllItems } from '../../transport/lithicClient';

export const accountHolderOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['accountHolder'],
			},
		},
		options: [
			{
				name: 'Create Individual',
				value: 'createIndividual',
				description: 'Create an individual account holder',
				action: 'Create individual account holder',
			},
			{
				name: 'Create Business',
				value: 'createBusiness',
				description: 'Create a business account holder',
				action: 'Create business account holder',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get an account holder by token',
				action: 'Get an account holder',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update an account holder',
				action: 'Update an account holder',
			},
			{
				name: 'Get Many',
				value: 'getMany',
				description: 'List all account holders',
				action: 'Get many account holders',
			},
			{
				name: 'Get Document',
				value: 'getDocument',
				description: 'Get account holder document',
				action: 'Get account holder document',
			},
			{
				name: 'Upload Document',
				value: 'uploadDocument',
				description: 'Upload document for KYC/KYB',
				action: 'Upload account holder document',
			},
			{
				name: 'Submit for KYC',
				value: 'submitKyc',
				description: 'Submit account holder for KYC verification',
				action: 'Submit for KYC',
			},
			{
				name: 'Get KYC Status',
				value: 'getKycStatus',
				description: 'Get KYC verification status',
				action: 'Get KYC status',
			},
			{
				name: 'Resubmit KYC',
				value: 'resubmitKyc',
				description: 'Resubmit account holder for KYC',
				action: 'Resubmit KYC',
			},
		],
		default: 'getMany',
	},
];

export const accountHolderFields: INodeProperties[] = [
	// ----------------------------------
	//         accountHolder: get/update/getDocument/submitKyc/getKycStatus/resubmitKyc
	// ----------------------------------
	{
		displayName: 'Account Holder Token',
		name: 'accountHolderToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['get', 'update', 'getDocument', 'uploadDocument', 'submitKyc', 'getKycStatus', 'resubmitKyc'],
			},
		},
		description: 'Unique identifier for the account holder',
	},

	// ----------------------------------
	//         accountHolder: createIndividual
	// ----------------------------------
	{
		displayName: 'First Name',
		name: 'firstName',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		description: 'First name of the individual',
	},
	{
		displayName: 'Last Name',
		name: 'lastName',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		description: 'Last name of the individual',
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		description: 'Email address of the individual',
	},
	{
		displayName: 'Phone Number',
		name: 'phoneNumber',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		description: 'Phone number in E.164 format (e.g., +14155551234)',
	},
	{
		displayName: 'Date of Birth',
		name: 'dob',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'YYYY-MM-DD',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		description: 'Date of birth in YYYY-MM-DD format',
	},
	{
		displayName: 'Individual Address',
		name: 'individualAddress',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: false,
		},
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		options: [
			{
				name: 'addressDetails',
				displayName: 'Address Details',
				values: [
					{
						displayName: 'Address Line 1',
						name: 'address1',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Address Line 2',
						name: 'address2',
						type: 'string',
						default: '',
					},
					{
						displayName: 'City',
						name: 'city',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'State',
						name: 'state',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Postal Code',
						name: 'postalCode',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Country',
						name: 'country',
						type: 'string',
						default: 'USA',
						required: true,
					},
				],
			},
		],
		description: 'Address of the individual',
	},
	{
		displayName: 'Additional Individual Fields',
		name: 'additionalIndividualFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createIndividual'],
			},
		},
		options: [
			{
				displayName: 'SSN (Last 4)',
				name: 'ssnLast4',
				type: 'string',
				default: '',
				description: 'Last 4 digits of SSN',
			},
			{
				displayName: 'Government ID',
				name: 'governmentId',
				type: 'string',
				default: '',
				description: 'Full SSN or government ID number',
			},
			{
				displayName: 'External ID',
				name: 'externalId',
				type: 'string',
				default: '',
				description: 'External identifier for the account holder',
			},
		],
	},

	// ----------------------------------
	//         accountHolder: createBusiness
	// ----------------------------------
	{
		displayName: 'Business Name',
		name: 'businessName',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createBusiness'],
			},
		},
		description: 'Legal name of the business',
	},
	{
		displayName: 'Business Type',
		name: 'businessType',
		type: 'options',
		required: true,
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createBusiness'],
			},
		},
		options: [
			{ name: 'Corporation', value: 'CORPORATION' },
			{ name: 'LLC', value: 'LLC' },
			{ name: 'Partnership', value: 'PARTNERSHIP' },
			{ name: 'Sole Proprietorship', value: 'SOLE_PROPRIETORSHIP' },
			{ name: 'Non-Profit', value: 'NON_PROFIT' },
		],
		default: 'CORPORATION',
		description: 'Type of business entity',
	},
	{
		displayName: 'Tax ID (EIN)',
		name: 'taxId',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createBusiness'],
			},
		},
		description: 'Federal tax ID (EIN) of the business',
	},
	{
		displayName: 'Business Address',
		name: 'businessAddress',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: false,
		},
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createBusiness'],
			},
		},
		options: [
			{
				name: 'addressDetails',
				displayName: 'Address Details',
				values: [
					{
						displayName: 'Address Line 1',
						name: 'address1',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Address Line 2',
						name: 'address2',
						type: 'string',
						default: '',
					},
					{
						displayName: 'City',
						name: 'city',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'State',
						name: 'state',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Postal Code',
						name: 'postalCode',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Country',
						name: 'country',
						type: 'string',
						default: 'USA',
						required: true,
					},
				],
			},
		],
		description: 'Address of the business',
	},
	{
		displayName: 'Beneficial Owner',
		name: 'beneficialOwner',
		type: 'fixedCollection',
		typeOptions: {
			multipleValues: false,
		},
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createBusiness'],
			},
		},
		options: [
			{
				name: 'ownerDetails',
				displayName: 'Owner Details',
				values: [
					{
						displayName: 'First Name',
						name: 'firstName',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Last Name',
						name: 'lastName',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Email',
						name: 'email',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Phone Number',
						name: 'phoneNumber',
						type: 'string',
						default: '',
						required: true,
					},
					{
						displayName: 'Date of Birth',
						name: 'dob',
						type: 'string',
						default: '',
						placeholder: 'YYYY-MM-DD',
						required: true,
					},
				],
			},
		],
		description: 'Beneficial owner with 25%+ ownership',
	},
	{
		displayName: 'Additional Business Fields',
		name: 'additionalBusinessFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['createBusiness'],
			},
		},
		options: [
			{
				displayName: 'DBA Name',
				name: 'dbaName',
				type: 'string',
				default: '',
				description: 'Doing Business As name',
			},
			{
				displayName: 'Website URL',
				name: 'websiteUrl',
				type: 'string',
				default: '',
				description: 'Business website URL',
			},
			{
				displayName: 'Phone Number',
				name: 'phoneNumber',
				type: 'string',
				default: '',
				description: 'Business phone number',
			},
			{
				displayName: 'External ID',
				name: 'externalId',
				type: 'string',
				default: '',
				description: 'External identifier for the account holder',
			},
		],
	},

	// ----------------------------------
	//         accountHolder: update
	// ----------------------------------
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['update'],
			},
		},
		options: [
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				default: '',
				description: 'Updated email address',
			},
			{
				displayName: 'Phone Number',
				name: 'phoneNumber',
				type: 'string',
				default: '',
				description: 'Updated phone number',
			},
			{
				displayName: 'External ID',
				name: 'externalId',
				type: 'string',
				default: '',
				description: 'Updated external identifier',
			},
		],
	},

	// ----------------------------------
	//         accountHolder: getMany
	// ----------------------------------
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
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
				resource: ['accountHolder'],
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
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['getMany'],
			},
		},
		options: [
			{
				displayName: 'External ID',
				name: 'externalId',
				type: 'string',
				default: '',
				description: 'Filter by external ID',
			},
			{
				displayName: 'Account Token',
				name: 'accountToken',
				type: 'string',
				default: '',
				description: 'Filter by account token',
			},
		],
	},

	// ----------------------------------
	//         accountHolder: uploadDocument
	// ----------------------------------
	{
		displayName: 'Document Type',
		name: 'documentType',
		type: 'options',
		required: true,
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['uploadDocument'],
			},
		},
		options: [
			{ name: 'Drivers License', value: 'DRIVERS_LICENSE' },
			{ name: 'Passport', value: 'PASSPORT' },
			{ name: 'Passport Card', value: 'PASSPORT_CARD' },
			{ name: 'EIN Letter', value: 'EIN_LETTER' },
			{ name: 'Tax Return', value: 'TAX_RETURN' },
			{ name: 'Operating Agreement', value: 'OPERATING_AGREEMENT' },
			{ name: 'Certificate of Formation', value: 'CERTIFICATE_OF_FORMATION' },
			{ name: 'Certificate of Good Standing', value: 'CERTIFICATE_OF_GOOD_STANDING' },
			{ name: 'Other', value: 'OTHER' },
		],
		default: 'DRIVERS_LICENSE',
		description: 'Type of document being uploaded',
	},
	{
		displayName: 'Binary Property',
		name: 'binaryPropertyName',
		type: 'string',
		required: true,
		default: 'data',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['uploadDocument'],
			},
		},
		description: 'Name of the binary property containing the document file',
	},

	// ----------------------------------
	//         accountHolder: getDocument
	// ----------------------------------
	{
		displayName: 'Document Token',
		name: 'documentToken',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: {
				resource: ['accountHolder'],
				operation: ['getDocument'],
			},
		},
		description: 'Unique identifier for the document',
	},
];

export async function executeAccountHolder(
	this: IExecuteFunctions,
	i: number,
): Promise<INodeExecutionData[]> {
	const operation = this.getNodeParameter('operation', i) as string;
	let responseData: IDataObject | IDataObject[];

	if (operation === 'createIndividual') {
		const firstName = this.getNodeParameter('firstName', i) as string;
		const lastName = this.getNodeParameter('lastName', i) as string;
		const email = this.getNodeParameter('email', i) as string;
		const phoneNumber = this.getNodeParameter('phoneNumber', i) as string;
		const dob = this.getNodeParameter('dob', i) as string;
		const addressData = this.getNodeParameter('individualAddress', i) as IDataObject;
		const additionalFields = this.getNodeParameter('additionalIndividualFields', i) as IDataObject;

		const individual: IDataObject = {
			first_name: firstName,
			last_name: lastName,
			email,
			phone_number: phoneNumber,
			dob,
		};

		if (addressData.addressDetails) {
			const addr = addressData.addressDetails as IDataObject;
			individual.address = {
				address1: addr.address1,
				address2: addr.address2 || undefined,
				city: addr.city,
				state: addr.state,
				postal_code: addr.postalCode,
				country: addr.country,
			};
		}

		if (additionalFields.ssnLast4) {
			individual.government_id = additionalFields.ssnLast4;
		}
		if (additionalFields.governmentId) {
			individual.government_id = additionalFields.governmentId;
		}

		const body: IDataObject = {
			individual,
			workflow: 'KYC_BASIC',
		};

		if (additionalFields.externalId) {
			body.external_id = additionalFields.externalId;
		}

		responseData = await lithicApiRequest(this, 'POST', '/account_holders', body);
	} else if (operation === 'createBusiness') {
		const businessName = this.getNodeParameter('businessName', i) as string;
		const businessType = this.getNodeParameter('businessType', i) as string;
		const taxId = this.getNodeParameter('taxId', i) as string;
		const addressData = this.getNodeParameter('businessAddress', i) as IDataObject;
		const ownerData = this.getNodeParameter('beneficialOwner', i) as IDataObject;
		const additionalFields = this.getNodeParameter('additionalBusinessFields', i) as IDataObject;

		const business: IDataObject = {
			business_name: businessName,
			entity_type: businessType,
			government_id: taxId,
		};

		if (addressData.addressDetails) {
			const addr = addressData.addressDetails as IDataObject;
			business.address = {
				address1: addr.address1,
				address2: addr.address2 || undefined,
				city: addr.city,
				state: addr.state,
				postal_code: addr.postalCode,
				country: addr.country,
			};
		}

		if (additionalFields.dbaName) {
			business.dba_business_name = additionalFields.dbaName;
		}
		if (additionalFields.websiteUrl) {
			business.website_url = additionalFields.websiteUrl;
		}
		if (additionalFields.phoneNumber) {
			business.phone_number = additionalFields.phoneNumber;
		}

		const body: IDataObject = {
			business_entity: business,
			workflow: 'KYB_BASIC',
		};

		if (ownerData.ownerDetails) {
			const owner = ownerData.ownerDetails as IDataObject;
			body.beneficial_owner_individuals = [
				{
					first_name: owner.firstName,
					last_name: owner.lastName,
					email: owner.email,
					phone_number: owner.phoneNumber,
					dob: owner.dob,
				},
			];
		}

		if (additionalFields.externalId) {
			body.external_id = additionalFields.externalId;
		}

		responseData = await lithicApiRequest(this, 'POST', '/account_holders', body);
	} else if (operation === 'get') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/account_holders/${accountHolderToken}`);
	} else if (operation === 'update') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		const updateFields = this.getNodeParameter('updateFields', i) as IDataObject;

		const body: IDataObject = {};
		if (updateFields.email) {
			body.email = updateFields.email;
		}
		if (updateFields.phoneNumber) {
			body.phone_number = updateFields.phoneNumber;
		}
		if (updateFields.externalId) {
			body.external_id = updateFields.externalId;
		}

		responseData = await lithicApiRequest(this, 'PATCH', `/account_holders/${accountHolderToken}`, body);
	} else if (operation === 'getMany') {
		const returnAll = this.getNodeParameter('returnAll', i) as boolean;
		const filters = this.getNodeParameter('filters', i) as IDataObject;

		const qs: IDataObject = {};
		if (filters.externalId) {
			qs.external_id = filters.externalId;
		}
		if (filters.accountToken) {
			qs.account_token = filters.accountToken;
		}

		if (returnAll) {
			responseData = await lithicApiRequestAllItems<IDataObject>(this, 'GET', '/account_holders', {}, qs);
		} else {
			const limit = this.getNodeParameter('limit', i) as number;
			qs.page_size = limit;
			responseData = await lithicApiRequest(this, 'GET', '/account_holders', {}, qs);
			responseData = (responseData as IDataObject).data as IDataObject[];
		}
	} else if (operation === 'getDocument') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		const documentToken = this.getNodeParameter('documentToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/account_holders/${accountHolderToken}/documents/${documentToken}`);
	} else if (operation === 'uploadDocument') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		const documentType = this.getNodeParameter('documentType', i) as string;

		// In real implementation, would handle binary upload
		const body: IDataObject = {
			document_type: documentType,
		};

		responseData = await lithicApiRequest(this, 'POST', `/account_holders/${accountHolderToken}/documents`, body);
	} else if (operation === 'submitKyc') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		responseData = await lithicApiRequest(this, 'POST', `/account_holders/${accountHolderToken}/submit`);
	} else if (operation === 'getKycStatus') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		responseData = await lithicApiRequest(this, 'GET', `/account_holders/${accountHolderToken}`);
		// Extract KYC-specific fields
		responseData = {
			token: (responseData as IDataObject).token,
			status: (responseData as IDataObject).status,
			status_reasons: (responseData as IDataObject).status_reasons,
			verification_application: (responseData as IDataObject).verification_application,
		};
	} else if (operation === 'resubmitKyc') {
		const accountHolderToken = this.getNodeParameter('accountHolderToken', i) as string;
		responseData = await lithicApiRequest(this, 'POST', `/account_holders/${accountHolderToken}/resubmit`);
	} else {
		throw new Error(`Unknown operation: ${operation}`);
	}

	const executionData = this.helpers.constructExecutionMetaData(
		this.helpers.returnJsonArray(responseData),
		{ itemData: { item: i } },
	);
	return executionData;
}
