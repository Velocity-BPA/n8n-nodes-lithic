/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

/**
 * Lithic API Endpoints
 *
 * Base URLs and endpoints for the Lithic card issuing platform API.
 */

export const LITHIC_API_ENDPOINTS = {
  PRODUCTION: 'https://api.lithic.com/v1',
  SANDBOX: 'https://sandbox.lithic.com/v1',
} as const;

export const API_PATHS = {
  // Card endpoints
  CARDS: '/cards',
  CARD: '/cards/:token',
  CARD_PROVISION: '/cards/:token/provision',
  CARD_REISSUE: '/cards/:token/reissue',
  CARD_RENEW: '/cards/:token/renew',
  CARD_EMBED: '/embed/card',
  CARD_PAN: '/cards/:token/pan',
  CARD_CVV: '/cards/:token/cvv',
  CARD_PIN: '/cards/:token/pin',
  CARD_SPEND_LIMITS: '/cards/:token/spend_limits',
  CARDS_SEARCH: '/cards/search',

  // Card Program endpoints
  CARD_PROGRAMS: '/card_programs',
  CARD_PROGRAM: '/card_programs/:token',
  CARD_PROGRAM_SPEND_LIMITS: '/card_programs/:token/spend_limits',

  // Account endpoints
  ACCOUNTS: '/accounts',
  ACCOUNT: '/accounts/:token',
  ACCOUNT_BALANCE: '/accounts/:token/balance',
  ACCOUNT_CREDIT_CONFIG: '/accounts/:token/credit_configuration',
  ACCOUNT_LIMITS: '/accounts/:token/limits',
  ACCOUNT_STATEMENTS: '/accounts/:token/statements',
  ACCOUNT_SPEND: '/accounts/:token/spend',

  // Account Holder endpoints
  ACCOUNT_HOLDERS: '/account_holders',
  ACCOUNT_HOLDER: '/account_holders/:token',
  ACCOUNT_HOLDER_DOCUMENT: '/account_holders/:token/documents/:document_token',
  ACCOUNT_HOLDER_DOCUMENTS: '/account_holders/:token/documents',
  ACCOUNT_HOLDER_KYC: '/account_holders/:token/resubmit',

  // Transaction endpoints
  TRANSACTIONS: '/transactions',
  TRANSACTION: '/transactions/:token',
  TRANSACTIONS_BY_CARD: '/cards/:token/transactions',
  TRANSACTIONS_BY_ACCOUNT: '/accounts/:token/transactions',
  TRANSACTIONS_SEARCH: '/transactions/search',
  TRANSACTIONS_ENHANCED_DATA: '/transactions/:token/enhanced_commercial_data',

  // Simulate endpoints (sandbox only)
  SIMULATE_AUTHORIZATION: '/simulate/authorize',
  SIMULATE_AUTH_ADVICE: '/simulate/authorization_advice',
  SIMULATE_CLEARING: '/simulate/clearing',
  SIMULATE_RETURN: '/simulate/return',
  SIMULATE_VOID: '/simulate/void',

  // Authorization endpoints
  AUTHORIZATIONS: '/authorizations',
  AUTHORIZATION: '/authorizations/:token',
  AUTHORIZATION_PENDING: '/authorizations/pending',
  AUTHORIZATION_APPROVE: '/authorizations/:token/approve',
  AUTHORIZATION_DECLINE: '/authorizations/:token/decline',

  // Payment endpoints
  PAYMENTS: '/payments',
  PAYMENT: '/payments/:token',
  PAYMENT_RETRY: '/payments/:token/retry',
  SIMULATE_PAYMENT_RELEASE: '/simulate/payments/:token/release',
  SIMULATE_PAYMENT_RETURN: '/simulate/payments/:token/return',

  // Transfer endpoints
  TRANSFERS: '/transfers',
  TRANSFER: '/transfers/:token',

  // Balance endpoints
  BALANCES: '/balances',
  BALANCE: '/balances/:financial_account_token',
  SETTLEMENT_DETAILS: '/balances/:financial_account_token/settlement',

  // Financial Account endpoints
  FINANCIAL_ACCOUNTS: '/financial_accounts',
  FINANCIAL_ACCOUNT: '/financial_accounts/:token',
  FINANCIAL_ACCOUNT_BALANCE: '/financial_accounts/:token/balance',
  FINANCIAL_ACCOUNT_STATEMENTS: '/financial_accounts/:token/statements',

  // External Bank Account endpoints
  EXTERNAL_BANK_ACCOUNTS: '/external_bank_accounts',
  EXTERNAL_BANK_ACCOUNT: '/external_bank_accounts/:token',
  EXTERNAL_BANK_ACCOUNT_VERIFY: '/external_bank_accounts/:token/verify',
  EXTERNAL_BANK_ACCOUNT_RETRY_MICRO: '/external_bank_accounts/:token/retry_micro_deposits',
  EXTERNAL_BANK_ACCOUNT_MICRO_STATUS: '/external_bank_accounts/:token/micro_deposits',

  // Book Transfer endpoints
  BOOK_TRANSFERS: '/book_transfers',
  BOOK_TRANSFER: '/book_transfers/:token',
  BOOK_TRANSFER_REVERSE: '/book_transfers/:token/reverse',

  // Statement endpoints
  STATEMENTS: '/statements',
  STATEMENT: '/statements/:token',
  STATEMENT_LINE_ITEMS: '/statements/:token/line_items',

  // Dispute endpoints
  DISPUTES: '/disputes',
  DISPUTE: '/disputes/:token',
  DISPUTE_EVIDENCE: '/disputes/:token/evidence',
  DISPUTE_EVIDENCE_ITEM: '/disputes/:token/evidence/:evidence_token',
  DISPUTE_EVIDENCE_UPLOAD: '/disputes/:token/evidence/upload',
  DISPUTE_EVIDENCE_INIT: '/disputes/:token/evidence/init_upload',

  // Auth Rule endpoints
  AUTH_RULES: '/auth_rules',
  AUTH_RULE: '/auth_rules/:token',
  AUTH_RULE_APPLY: '/auth_rules/:token/apply',
  AUTH_RULE_REMOVE: '/auth_rules/:token/remove',
  AUTH_RULE_REPORT: '/auth_rules/:token/report',
  AUTH_RULES_MIGRATE: '/auth_rules/migrate',

  // Velocity Limit endpoints
  VELOCITY_LIMITS: '/velocity_limits',
  VELOCITY_LIMIT: '/velocity_limits/:token',

  // Token endpoints
  TOKENS: '/tokens',
  TOKEN: '/tokens/:token',
  TOKEN_ACTIVATE: '/tokens/:token/activate',
  TOKEN_DEACTIVATE: '/tokens/:token/deactivate',
  TOKEN_PAUSE: '/tokens/:token/pause',
  TOKEN_UNPAUSE: '/tokens/:token/unpause',
  TOKEN_UPDATE_STATE: '/tokens/:token/update_digital_wallet_state',
  SIMULATE_TOKEN: '/simulate/tokens',

  // Digital Wallet endpoints
  PROVISION_APPLE_PAY: '/cards/:token/provision/apple_pay',
  PROVISION_GOOGLE_PAY: '/cards/:token/provision/google_pay',
  PROVISION_SAMSUNG_PAY: '/cards/:token/provision/samsung_pay',
  TOKENIZATION_STATUS: '/cards/:token/tokenization',
  TOKEN_BY_DPAN: '/tokens/dpan/:dpan',
  DIGITAL_WALLET_TOKENS: '/digital_wallets/tokens',

  // 3D Secure endpoints
  THREE_DS_AUTHENTICATE: '/three_ds_authentication',
  THREE_DS_AUTH: '/three_ds_authentication/:token',
  THREE_DS_SIMULATE: '/simulate/three_ds',
  THREE_DS_CHALLENGE: '/three_ds_authentication/:token/challenge_response',

  // Event endpoints
  EVENTS: '/events',
  EVENT: '/events/:token',
  EVENT_RESEND: '/events/:token/resend',
  EVENT_SUBSCRIPTIONS: '/events/:token/subscriptions',

  // Webhook endpoints
  WEBHOOKS: '/webhooks',
  WEBHOOK: '/webhooks/:token',
  WEBHOOK_ROTATE: '/webhooks/:token/rotate_secret',
  WEBHOOK_SIMULATE: '/webhooks/:token/send_simulated_event',
  WEBHOOK_EVENTS: '/webhooks/:token/events',
  WEBHOOK_RECOVER: '/webhooks/:token/recover',
  WEBHOOK_REPLAY: '/webhooks/:token/replay_missing_events',

  // Report endpoints
  REPORTS_SETTLEMENT: '/reports/settlement',
  REPORT_SETTLEMENT: '/reports/settlement/:token',
  REPORT_DETAILS: '/reports/:token/details',
  REPORT_DOWNLOAD: '/reports/:token/download',

  // Tokenization Decisioning endpoints
  TOKENIZATION_SECRET: '/tokenization_decisioning/secret',
  TOKENIZATION_ROTATE: '/tokenization_decisioning/secret/rotate',

  // Responder Endpoint endpoints
  RESPONDER_ENDPOINTS: '/responder_endpoints',
  RESPONDER_ENDPOINT: '/responder_endpoints/:token',
  RESPONDER_ENDPOINT_HEALTH: '/responder_endpoints/:token/health',

  // Utility endpoints
  API_STATUS: '/status',
} as const;

/**
 * Get the base URL for a given environment
 */
export function getBaseUrl(
  environment: 'production' | 'sandbox' | 'custom',
  customEndpoint?: string,
): string {
  switch (environment) {
    case 'production':
      return LITHIC_API_ENDPOINTS.PRODUCTION;
    case 'sandbox':
      return LITHIC_API_ENDPOINTS.SANDBOX;
    case 'custom':
      return customEndpoint || LITHIC_API_ENDPOINTS.SANDBOX;
    default:
      return LITHIC_API_ENDPOINTS.SANDBOX;
  }
}

/**
 * Replace path parameters in an endpoint
 */
export function buildPath(path: string, params: Record<string, string>): string {
  let result = path;
  for (const [key, value] of Object.entries(params)) {
    result = result.replace(`:${key}`, encodeURIComponent(value));
  }
  return result;
}
