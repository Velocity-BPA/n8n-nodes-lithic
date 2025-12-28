/*
 * Copyright (c) Velocity BPA, LLC
 * Licensed under the Business Source License 1.1
 */

import { Lithic } from '../../nodes/Lithic/Lithic.node';
import { LithicTrigger } from '../../nodes/Lithic/LithicTrigger.node';

describe('Lithic Node', () => {
	let lithicNode: Lithic;
	let lithicTrigger: LithicTrigger;

	beforeEach(() => {
		lithicNode = new Lithic();
		lithicTrigger = new LithicTrigger();
	});

	describe('Lithic Action Node', () => {
		it('should have correct node description', () => {
			expect(lithicNode.description.displayName).toBe('Lithic');
			expect(lithicNode.description.name).toBe('lithic');
			expect(lithicNode.description.group).toContain('transform');
		});

		it('should have required credentials', () => {
			expect(lithicNode.description.credentials).toBeDefined();
			expect(lithicNode.description.credentials?.length).toBeGreaterThan(0);
			expect(lithicNode.description.credentials?.[0].name).toBe('lithicApi');
		});

		it('should have resource property', () => {
			const resourceProp = lithicNode.description.properties?.find(
				(p) => p.name === 'resource'
			);
			expect(resourceProp).toBeDefined();
			expect(resourceProp?.type).toBe('options');
		});

		it('should have all 25 resources', () => {
			const resourceProp = lithicNode.description.properties?.find(
				(p) => p.name === 'resource'
			);
			expect(resourceProp?.options?.length).toBe(25);
		});

		it('should have card resource', () => {
			const resourceProp = lithicNode.description.properties?.find(
				(p) => p.name === 'resource'
			);
			const cardResource = (resourceProp?.options as any[])?.find(
				(o) => o.value === 'card'
			);
			expect(cardResource).toBeDefined();
		});

		it('should have account resource', () => {
			const resourceProp = lithicNode.description.properties?.find(
				(p) => p.name === 'resource'
			);
			const accountResource = (resourceProp?.options as any[])?.find(
				(o) => o.value === 'account'
			);
			expect(accountResource).toBeDefined();
		});

		it('should have transaction resource', () => {
			const resourceProp = lithicNode.description.properties?.find(
				(p) => p.name === 'resource'
			);
			const transactionResource = (resourceProp?.options as any[])?.find(
				(o) => o.value === 'transaction'
			);
			expect(transactionResource).toBeDefined();
		});
	});

	describe('Lithic Trigger Node', () => {
		it('should have correct node description', () => {
			expect(lithicTrigger.description.displayName).toBe('Lithic Trigger');
			expect(lithicTrigger.description.name).toBe('lithicTrigger');
			expect(lithicTrigger.description.group).toContain('trigger');
		});

		it('should have webhook configuration', () => {
			expect(lithicTrigger.description.webhooks).toBeDefined();
			expect(lithicTrigger.description.webhooks?.length).toBe(1);
		});

		it('should have event category property', () => {
			const eventCategoryProp = lithicTrigger.description.properties?.find(
				(p) => p.name === 'eventCategory'
			);
			expect(eventCategoryProp).toBeDefined();
			expect(eventCategoryProp?.type).toBe('options');
		});
	});
});
