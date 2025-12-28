/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { lithicApiRequest } from './lithicClient';
import { API_PATHS } from '../constants/endpoints';

/**
 * Simulation Client
 *
 * Provides utilities for sandbox simulation operations.
 * These operations are only available in the sandbox environment.
 */

export interface SimulateAuthorizationParams {
  pan: string;
  amount: number;
  descriptor?: string;
  mcc?: string;
  merchantAcceptorId?: string;
  merchantCity?: string;
  merchantState?: string;
  merchantCountry?: string;
  partialApprovalCapable?: boolean;
}

export interface SimulateClearingParams {
  token: string;
  amount?: number;
}

export interface SimulateReturnParams {
  pan: string;
  amount: number;
  descriptor?: string;
}

export interface SimulateVoidParams {
  token: string;
  amount?: number;
}

/**
 * Simulate an authorization
 */
export async function simulateAuthorization(
  context: IExecuteFunctions,
  params: SimulateAuthorizationParams,
): Promise<IDataObject> {
  const body: IDataObject = {
    pan: params.pan,
    amount: params.amount,
  };

  if (params.descriptor) {
    body.descriptor = params.descriptor;
  }
  if (params.mcc) {
    body.mcc = params.mcc;
  }
  if (params.merchantAcceptorId) {
    body.merchant_acceptor_id = params.merchantAcceptorId;
  }
  if (params.merchantCity) {
    body.merchant_city = params.merchantCity;
  }
  if (params.merchantState) {
    body.merchant_state = params.merchantState;
  }
  if (params.merchantCountry) {
    body.merchant_country = params.merchantCountry;
  }
  if (params.partialApprovalCapable !== undefined) {
    body.partial_approval_capable = params.partialApprovalCapable;
  }

  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_AUTHORIZATION,
    body,
  });
}

/**
 * Simulate an authorization advice
 */
export async function simulateAuthorizationAdvice(
  context: IExecuteFunctions,
  token: string,
  amount: number,
): Promise<IDataObject> {
  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_AUTH_ADVICE,
    body: {
      token,
      amount,
    },
  });
}

/**
 * Simulate a clearing
 */
export async function simulateClearing(
  context: IExecuteFunctions,
  params: SimulateClearingParams,
): Promise<IDataObject> {
  const body: IDataObject = {
    token: params.token,
  };

  if (params.amount !== undefined) {
    body.amount = params.amount;
  }

  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_CLEARING,
    body,
  });
}

/**
 * Simulate a return
 */
export async function simulateReturn(
  context: IExecuteFunctions,
  params: SimulateReturnParams,
): Promise<IDataObject> {
  const body: IDataObject = {
    pan: params.pan,
    amount: params.amount,
  };

  if (params.descriptor) {
    body.descriptor = params.descriptor;
  }

  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_RETURN,
    body,
  });
}

/**
 * Simulate a void
 */
export async function simulateVoid(
  context: IExecuteFunctions,
  params: SimulateVoidParams,
): Promise<IDataObject> {
  const body: IDataObject = {
    token: params.token,
  };

  if (params.amount !== undefined) {
    body.amount = params.amount;
  }

  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_VOID,
    body,
  });
}

/**
 * Simulate a token for digital wallet
 */
export async function simulateToken(
  context: IExecuteFunctions,
  cardToken: string,
  tokenizationType: string,
): Promise<IDataObject> {
  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_TOKEN,
    body: {
      card_token: cardToken,
      tokenization_source: tokenizationType,
    },
  });
}

/**
 * Simulate a 3DS challenge
 */
export async function simulate3DSChallenge(
  context: IExecuteFunctions,
  cardToken: string,
  merchantInfo?: IDataObject,
): Promise<IDataObject> {
  const body: IDataObject = {
    card_token: cardToken,
  };

  if (merchantInfo) {
    body.merchant = merchantInfo;
  }

  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.THREE_DS_SIMULATE,
    body,
  });
}

/**
 * Simulate payment release
 */
export async function simulatePaymentRelease(
  context: IExecuteFunctions,
  paymentToken: string,
): Promise<IDataObject> {
  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_PAYMENT_RELEASE.replace(':token', paymentToken),
  });
}

/**
 * Simulate payment return
 */
export async function simulatePaymentReturn(
  context: IExecuteFunctions,
  paymentToken: string,
  returnCode?: string,
): Promise<IDataObject> {
  const body: IDataObject = {};

  if (returnCode) {
    body.return_reason_code = returnCode;
  }

  return lithicApiRequest(context, {
    method: 'POST',
    endpoint: API_PATHS.SIMULATE_PAYMENT_RETURN.replace(':token', paymentToken),
    body,
  });
}
