/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

import { IExecuteFunctions, INodeExecutionData, IDataObject, INodeProperties } from 'n8n-workflow';
import { lithicApiRequest, withIdempotency } from '../../transport/lithicClient';
import { API_PATHS } from '../../constants/endpoints';

/**
 * Tokenization Decisioning Resource
 *
 * Operations for managing tokenization decisioning secrets.
 * These secrets are used for real-time tokenization decisioning.
 */

export const tokenizationDecisioningOperations: INodeProperties[] = [
  {
    displayName: 'Operation',
    name: 'operation',
    type: 'options',
    noDataExpression: true,
    displayOptions: {
      show: {
        resource: ['tokenizationDecisioning'],
      },
    },
    options: [
      { name: 'Get Secret', value: 'getSecret', description: 'Get the tokenization decisioning secret', action: 'Get tokenization secret' },
      { name: 'Rotate Secret', value: 'rotateSecret', description: 'Rotate the tokenization decisioning secret', action: 'Rotate tokenization secret' },
    ],
    default: 'getSecret',
  },
];

export const tokenizationDecisioningFields: INodeProperties[] = [
  // No additional fields needed - operations work on the configured account
];

/**
 * Execute tokenization decisioning operations
 */
export async function executeTokenizationDecisioning(
  this: IExecuteFunctions,
  index: number,
): Promise<INodeExecutionData[]> {
  const operation = this.getNodeParameter('operation', index) as string;
  let responseData: IDataObject | IDataObject[] = {};

  switch (operation) {
    case 'getSecret': {
      responseData = await lithicApiRequest(this, {
        method: 'GET',
        endpoint: API_PATHS.TOKENIZATION_SECRET,
      });
      break;
    }

    case 'rotateSecret': {
      responseData = await lithicApiRequest(this, {
        method: 'POST',
        endpoint: API_PATHS.TOKENIZATION_ROTATE,
        headers: withIdempotency(),
      });
      break;
    }
  }

  const executionData = this.helpers.constructExecutionMetaData(
    this.helpers.returnJsonArray(responseData),
    { itemData: { item: index } },
  );

  return executionData;
}
