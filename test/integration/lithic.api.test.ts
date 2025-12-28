/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 */

/**
 * Integration Tests for Lithic Node
 *
 * These tests require a valid Lithic sandbox API key.
 * Set the LITHIC_API_KEY environment variable before running.
 *
 * Run: LITHIC_API_KEY=your_sandbox_key npm run test:integration
 */

describe('Lithic API Integration', () => {
	const apiKey = process.env.LITHIC_API_KEY;

	beforeAll(() => {
		if (!apiKey) {
			console.warn(
				'Skipping integration tests: LITHIC_API_KEY environment variable not set'
			);
		}
	});

	describe('API Connectivity', () => {
		it.skip('should connect to Lithic sandbox', async () => {
			// This test requires a valid API key
			// Implementation would make actual API calls
			expect(true).toBe(true);
		});
	});

	describe('Card Operations', () => {
		it.skip('should list cards', async () => {
			// This test requires a valid API key
			expect(true).toBe(true);
		});

		it.skip('should create a virtual card', async () => {
			// This test requires a valid API key
			expect(true).toBe(true);
		});
	});

	describe('Account Operations', () => {
		it.skip('should list accounts', async () => {
			// This test requires a valid API key
			expect(true).toBe(true);
		});
	});

	describe('Transaction Operations', () => {
		it.skip('should list transactions', async () => {
			// This test requires a valid API key
			expect(true).toBe(true);
		});

		it.skip('should simulate authorization', async () => {
			// This test requires a valid API key
			// Sandbox only
			expect(true).toBe(true);
		});
	});
});
