/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 * Commercial use requires a separate commercial license.
 * See LICENSE file for details.
 */

/**
 * MCC (Merchant Category Codes)
 *
 * Common merchant category codes used for transaction categorization
 * and auth rule configuration.
 */

export const MCC_CODES = {
  // Airlines
  AIRLINES_AIR_CARRIERS: '3000-3299',
  AIRLINES_GENERAL: '4511',

  // Automotive
  AUTO_DEALERSHIPS: '5511',
  AUTO_PARTS: '5531',
  AUTO_SERVICE: '5541',
  AUTO_RENTALS: '7512',

  // Business Services
  BUSINESS_SERVICES: '7399',
  COMPUTER_SERVICES: '7379',
  CONSULTING_SERVICES: '7392',

  // Education
  COLLEGES_UNIVERSITIES: '8220',
  SCHOOLS_ELEMENTARY_SECONDARY: '8211',

  // Entertainment
  ENTERTAINMENT_GENERAL: '7929',
  MOVIE_THEATERS: '7832',
  VIDEO_GAME_ARCADES: '7994',

  // Financial Services
  FINANCIAL_INSTITUTIONS: '6010',
  SECURITIES_BROKERS: '6211',
  INSURANCE_SERVICES: '6300',

  // Food & Dining
  RESTAURANTS: '5812',
  FAST_FOOD: '5814',
  GROCERY_STORES: '5411',
  BARS_TAVERNS: '5813',

  // Gas Stations
  SERVICE_STATIONS: '5541',
  AUTOMATED_FUEL_DISPENSERS: '5542',

  // Government
  GOVERNMENT_SERVICES: '9399',
  FINES: '9222',
  TAX_PAYMENTS: '9311',

  // Healthcare
  DOCTORS: '8011',
  DENTISTS: '8021',
  HOSPITALS: '8062',
  PHARMACIES: '5912',
  MEDICAL_SERVICES: '8099',

  // Hotels & Lodging
  HOTELS_MOTELS: '7011',
  TIMESHARES: '7012',
  CAMPGROUNDS: '7033',

  // Professional Services
  LEGAL_SERVICES: '8111',
  ACCOUNTING_SERVICES: '8931',
  ARCHITECTURAL_SERVICES: '8911',

  // Retail
  DEPARTMENT_STORES: '5311',
  DISCOUNT_STORES: '5310',
  CLOTHING_STORES: '5651',
  SHOE_STORES: '5661',
  ELECTRONICS_STORES: '5732',
  FURNITURE_STORES: '5712',
  HARDWARE_STORES: '5251',
  JEWELRY_STORES: '5944',
  SPORTING_GOODS: '5941',
  BOOK_STORES: '5942',
  TOY_STORES: '5945',

  // Technology
  COMPUTER_SOFTWARE_STORES: '5734',
  COMPUTER_EQUIPMENT_STORES: '5045',

  // Travel
  TRAVEL_AGENCIES: '4722',
  TOUR_OPERATORS: '4723',
  CAR_RENTALS: '7512',
  CRUISE_LINES: '4411',

  // Utilities
  UTILITIES_ELECTRIC: '4900',
  UTILITIES_GAS: '4900',
  TELECOM_SERVICES: '4814',
  CABLE_SATELLITE: '4899',

  // Miscellaneous
  CHARITABLE_ORGANIZATIONS: '8398',
  MEMBERSHIP_ORGANIZATIONS: '8699',
  RELIGIOUS_ORGANIZATIONS: '8661',

  // Digital Services
  DIGITAL_GOODS: '5815',
  STREAMING_SERVICES: '5968',
  SOFTWARE_SUBSCRIPTIONS: '5817',

  // Gambling
  CASINOS: '7995',
  LOTTERIES: '7800',
  BETTING: '7801',

  // Adult
  ADULT_DIGITAL_CONTENT: '5967',
} as const;

export type MCCCode = (typeof MCC_CODES)[keyof typeof MCC_CODES];

/**
 * MCC Groups for common filtering scenarios
 */
export const MCC_GROUPS = {
  HIGH_RISK: ['7995', '7800', '7801', '5967'],
  TRAVEL: ['4511', '7011', '7512', '4722', '4723', '4411'],
  FOOD_DINING: ['5812', '5814', '5411', '5813'],
  FUEL: ['5541', '5542'],
  HEALTHCARE: ['8011', '8021', '8062', '5912', '8099'],
  RETAIL: ['5311', '5310', '5651', '5661', '5732', '5712', '5251', '5944', '5941', '5942', '5945'],
  DIGITAL: ['5815', '5968', '5817'],
  AUTOMOTIVE: ['5511', '5531', '5541', '7512'],
} as const;

export const MCC_GROUP_OPTIONS = [
  { name: 'High Risk', value: 'HIGH_RISK', description: 'Gambling, adult content, etc.' },
  { name: 'Travel', value: 'TRAVEL', description: 'Airlines, hotels, car rentals' },
  { name: 'Food & Dining', value: 'FOOD_DINING', description: 'Restaurants, grocery, bars' },
  { name: 'Fuel', value: 'FUEL', description: 'Gas stations' },
  { name: 'Healthcare', value: 'HEALTHCARE', description: 'Medical services, pharmacies' },
  { name: 'Retail', value: 'RETAIL', description: 'Stores, shops' },
  { name: 'Digital', value: 'DIGITAL', description: 'Digital goods, streaming' },
  { name: 'Automotive', value: 'AUTOMOTIVE', description: 'Auto dealers, parts, service' },
];
