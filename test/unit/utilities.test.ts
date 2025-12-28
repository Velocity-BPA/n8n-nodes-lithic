/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 */

import {
	generateIdempotencyKey,
	formatAmount,
	parseAmount,
	validateCardToken,
	validateAccountToken,
	buildFilterParams,
} from '../../nodes/Lithic/transport/lithicClient';

describe('Lithic Client Utilities', () => {
	describe('generateIdempotencyKey', () => {
		it('should generate unique keys', () => {
			const key1 = generateIdempotencyKey();
			const key2 = generateIdempotencyKey();
			expect(key1).not.toBe(key2);
		});

		it('should start with n8n prefix', () => {
			const key = generateIdempotencyKey();
			expect(key.startsWith('n8n-')).toBe(true);
		});

		it('should have reasonable length', () => {
			const key = generateIdempotencyKey();
			expect(key.length).toBeGreaterThan(15);
			expect(key.length).toBeLessThan(50);
		});
	});

	describe('formatAmount', () => {
		it('should format cents to dollars', () => {
			expect(formatAmount(100)).toBe('1.00');
			expect(formatAmount(1234)).toBe('12.34');
			expect(formatAmount(0)).toBe('0.00');
			expect(formatAmount(99999)).toBe('999.99');
		});

		it('should handle decimal amounts', () => {
			expect(formatAmount(50)).toBe('0.50');
			expect(formatAmount(5)).toBe('0.05');
		});
	});

	describe('parseAmount', () => {
		it('should parse dollars to cents', () => {
			expect(parseAmount(1)).toBe(100);
			expect(parseAmount(12.34)).toBe(1234);
			expect(parseAmount(0)).toBe(0);
		});

		it('should handle string input', () => {
			expect(parseAmount('1.00')).toBe(100);
			expect(parseAmount('12.34')).toBe(1234);
		});

		it('should round to nearest cent', () => {
			expect(parseAmount(1.234)).toBe(123);
			expect(parseAmount(1.235)).toBe(124);
		});
	});

	describe('validateCardToken', () => {
		it('should validate correct UUID format', () => {
			expect(validateCardToken('12345678-1234-1234-1234-123456789abc')).toBe(true);
			expect(validateCardToken('abcdef00-1234-5678-9abc-def012345678')).toBe(true);
		});

		it('should reject invalid formats', () => {
			expect(validateCardToken('invalid')).toBe(false);
			expect(validateCardToken('')).toBe(false);
			expect(validateCardToken('12345678-1234-1234-1234')).toBe(false);
		});
	});

	describe('validateAccountToken', () => {
		it('should validate correct UUID format', () => {
			expect(validateAccountToken('12345678-1234-1234-1234-123456789abc')).toBe(true);
		});

		it('should reject invalid formats', () => {
			expect(validateAccountToken('invalid')).toBe(false);
		});
	});

	describe('buildFilterParams', () => {
		it('should filter out undefined and null values', () => {
			const result = buildFilterParams({
				status: 'active',
				type: undefined,
				limit: null,
				page: 1,
			});
			expect(result).toEqual({
				status: 'active',
				page: 1,
			});
		});

		it('should filter out empty strings', () => {
			const result = buildFilterParams({
				name: 'test',
				email: '',
			});
			expect(result).toEqual({
				name: 'test',
			});
		});

		it('should preserve zero values', () => {
			const result = buildFilterParams({
				offset: 0,
				limit: 10,
			});
			expect(result).toEqual({
				offset: 0,
				limit: 10,
			});
		});
	});
});
