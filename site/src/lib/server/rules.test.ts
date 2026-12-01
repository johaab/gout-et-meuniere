import { describe, expect, it } from 'vitest';
import { assertVisible, canManage, canRate } from './rules.js';

const locals = (id: number, isAdmin = false) =>
	({ member: { id }, isAdmin }) as unknown as App.Locals;

describe('canManage', () => {
	it('allows the creator and admins only', () => {
		expect(canManage({ createdBy: 1 }, locals(1))).toBe(true);
		expect(canManage({ createdBy: 1 }, locals(2))).toBe(false);
		expect(canManage({ createdBy: 1 }, locals(2, true))).toBe(true);
	});
});

describe('canRate', () => {
	const open = (attendees: number[]) => ({
		status: 'open',
		attendees: attendees.map((memberId) => ({ memberId }))
	});
	it('lets any member rate when no attendees are listed', () => {
		expect(canRate(open([]), 7)).toBe(true);
	});
	it('restricts to attendees when they are listed', () => {
		expect(canRate(open([1, 2]), 2)).toBe(true);
		expect(canRate(open([1, 2]), 7)).toBe(false);
	});
	it('needs an open visit', () => {
		expect(canRate({ status: 'draft', attendees: [] }, 1)).toBe(false);
		expect(canRate({ status: 'closed', attendees: [] }, 1)).toBe(false);
	});
});

describe('assertVisible', () => {
	it('hides drafts from other members', () => {
		expect(() => assertVisible({ status: 'draft', createdBy: 1 }, locals(2))).toThrow();
		expect(() => assertVisible({ status: 'draft', createdBy: 1 }, locals(1))).not.toThrow();
		expect(() => assertVisible({ status: 'draft', createdBy: 1 }, locals(2, true))).not.toThrow();
		expect(() => assertVisible({ status: 'open', createdBy: 1 }, locals(2))).not.toThrow();
	});
});
