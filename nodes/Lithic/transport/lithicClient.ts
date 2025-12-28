/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import {
  IExecuteFunctions,
  ILoadOptionsFunctions,
  IHookFunctions,
  IWebhookFunctions,
  IHttpRequestMethods,
  IHttpRequestOptions,
  IDataObject,
  NodeApiError,
  JsonObject,
} from 'n8n-workflow';
import { getBaseUrl, buildPath } from '../constants/endpoints';

/**
 * Lithic API Client
 *
 * Handles all HTTP communication with the Lithic API.
 * Supports authentication, pagination, and error handling.
 */

export interface LithicCredentials {
  environment: 'production' | 'sandbox' | 'custom';
  customEndpoint?: string;
  apiKey: string;
  webhookSecret?: string;
  accountToken?: string;
}

export interface LithicRequestOptions {
  method: IHttpRequestMethods;
  endpoint: string;
  pathParams?: Record<string, string>;
  body?: IDataObject;
  qs?: IDataObject;
  headers?: IDataObject;
}

export interface PaginatedResponse<T> {
  data: T[];
  has_more: boolean;
  page?: number;
}

type ExecutionContext =
  | IExecuteFunctions
  | ILoadOptionsFunctions
  | IHookFunctions
  | IWebhookFunctions;

/**
 * Get Lithic API credentials
 */
export async function getCredentials(context: ExecutionContext): Promise<LithicCredentials> {
  const credentials = await context.getCredentials('lithicApi');
  return {
    environment: credentials.environment as 'production' | 'sandbox' | 'custom',
    customEndpoint: credentials.customEndpoint as string | undefined,
    apiKey: credentials.apiKey as string,
    webhookSecret: credentials.webhookSecret as string | undefined,
    accountToken: credentials.accountToken as string | undefined,
  };
}

/**
 * Make an authenticated request to the Lithic API
 * Supports both object-based and positional argument styles
 */
export async function lithicApiRequest(
  context: ExecutionContext,
  methodOrOptions: IHttpRequestMethods | LithicRequestOptions,
  endpoint?: string,
  body?: IDataObject,
  qs?: IDataObject,
  headers?: IDataObject,
): Promise<IDataObject> {
  // Handle both calling conventions
  let options: LithicRequestOptions;
  
  if (typeof methodOrOptions === 'string') {
    // Legacy positional arguments: lithicApiRequest(context, method, endpoint, body, qs, headers)
    options = {
      method: methodOrOptions,
      endpoint: endpoint!,
      body,
      qs,
      headers,
    };
  } else {
    // New object-based arguments: lithicApiRequest(context, options)
    options = methodOrOptions;
  }
  
  const credentials = await getCredentials(context);
  const baseUrl = getBaseUrl(credentials.environment, credentials.customEndpoint);

  let finalEndpoint = options.endpoint;
  if (options.pathParams) {
    finalEndpoint = buildPath(finalEndpoint, options.pathParams);
  }

  const requestOptions: IHttpRequestOptions = {
    method: options.method,
    url: `${baseUrl}${finalEndpoint}`,
    headers: {
      Authorization: credentials.apiKey,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
    json: true,
  };

  // Add account token if configured
  if (credentials.accountToken) {
    requestOptions.headers = {
      ...requestOptions.headers,
      'Lithic-Account': credentials.accountToken,
    };
  }

  if (options.body && Object.keys(options.body).length > 0) {
    requestOptions.body = options.body;
  }

  if (options.qs && Object.keys(options.qs).length > 0) {
    requestOptions.qs = options.qs;
  }

  try {
    const response = await context.helpers.httpRequest(requestOptions);
    return response as IDataObject;
  } catch (error) {
    throw new NodeApiError(context.getNode(), error as JsonObject, {
      message: `Lithic API Error: ${(error as Error).message}`,
    });
  }
}

/**
 * Make a paginated request to the Lithic API
 * Supports both object-based and positional argument styles
 */
export async function lithicApiRequestAllItems<T = IDataObject>(
  context: IExecuteFunctions,
  methodOrOptions: IHttpRequestMethods | LithicRequestOptions,
  endpoint?: string,
  bodyOrLimit?: IDataObject | number,
  qs?: IDataObject,
  limit?: number,
): Promise<T[]> {
  // Handle both calling conventions
  let options: LithicRequestOptions;
  let finalLimit: number | undefined;
  
  if (typeof methodOrOptions === 'string') {
    // Legacy positional arguments: lithicApiRequestAllItems(context, method, endpoint, body, qs, limit)
    options = {
      method: methodOrOptions,
      endpoint: endpoint!,
      body: typeof bodyOrLimit === 'object' ? bodyOrLimit : undefined,
      qs,
    };
    finalLimit = typeof bodyOrLimit === 'number' ? bodyOrLimit : limit;
  } else {
    // New object-based arguments: lithicApiRequestAllItems(context, options, limit)
    options = methodOrOptions;
    finalLimit = typeof endpoint === 'number' ? endpoint : undefined;
  }
  
  const returnData: T[] = [];
  let hasMore = true;
  let startingAfter: string | undefined;

  const finalQs: IDataObject = { ...options.qs, page_size: 100 };

  while (hasMore) {
    if (startingAfter) {
      finalQs.starting_after = startingAfter;
    }

    const response = (await lithicApiRequest(context, {
      ...options,
      qs: finalQs,
    }) as unknown) as PaginatedResponse<T>;

    if (response.data && Array.isArray(response.data)) {
      returnData.push(...response.data);

      if (response.data.length > 0) {
        const lastItem = response.data[response.data.length - 1] as IDataObject;
        startingAfter = lastItem.token as string;
      }

      hasMore = response.has_more === true;

      // Check if we've reached the limit
      if (finalLimit && returnData.length >= finalLimit) {
        return returnData.slice(0, finalLimit);
      }
    } else {
      hasMore = false;
    }
  }

  return returnData;
}

/**
 * Get idempotency key for requests
 */
export function generateIdempotencyKey(): string {
  return `n8n-${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
}

/**
 * Add idempotency header to request
 */
export function withIdempotency(headers: IDataObject = {}): IDataObject {
  return {
    ...headers,
    'Idempotency-Key': generateIdempotencyKey(),
  };
}

/**
 * Format amount from cents to dollars
 */
export function formatAmount(cents: number): string {
  return (cents / 100).toFixed(2);
}

/**
 * Parse amount from dollars to cents
 */
export function parseAmount(dollars: number | string): number {
  const amount = typeof dollars === 'string' ? parseFloat(dollars) : dollars;
  return Math.round(amount * 100);
}

/**
 * Validate card token format
 */
export function validateCardToken(token: string): boolean {
  return /^[a-f0-9-]{36}$/.test(token);
}

/**
 * Validate account token format
 */
export function validateAccountToken(token: string): boolean {
  return /^[a-f0-9-]{36}$/.test(token);
}

/**
 * Build filter query parameters
 */
export function buildFilterParams(filters: IDataObject): IDataObject {
  const params: IDataObject = {};

  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      params[key] = value;
    }
  }

  return params;
}

/**
 * Handle binary data for file uploads
 */
export async function uploadFile(
  context: IExecuteFunctions,
  endpoint: string,
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string,
): Promise<IDataObject> {
  const credentials = await getCredentials(context);
  const baseUrl = getBaseUrl(credentials.environment, credentials.customEndpoint);

  const formData = {
    file: {
      value: fileBuffer,
      options: {
        filename: fileName,
        contentType: mimeType,
      },
    },
  };

  const requestOptions: IHttpRequestOptions = {
    method: 'POST',
    url: `${baseUrl}${endpoint}`,
    headers: {
      Authorization: credentials.apiKey,
    },
    body: formData,
  };

  try {
    const response = await context.helpers.httpRequest(requestOptions);
    return response as IDataObject;
  } catch (error) {
    throw new NodeApiError(context.getNode(), error as JsonObject, {
      message: `Lithic API File Upload Error: ${(error as Error).message}`,
    });
  }
}
