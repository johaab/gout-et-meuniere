import { env } from 'cloudflare:workers';
import { beforeEach, expect, it } from 'vitest';
import { isAdmin, isAllowed } from './member.js';

beforeEach(() => {
	Object.assign(env, { ADMIN_EMAILS: 'Admin@x.ch', MEMBER_EMAILS: 'a@x.ch, b@x.ch,' });
});

it('reads the lists case-insensitively, ignoring spaces and empty entries', () => {
	expect(isAdmin('admin@x.ch')).toBe(true);
	expect(isAllowed('b@x.ch')).toBe(true);
	expect(isAllowed('')).toBe(false);
});

it('allows admins even if missing from the members list', () => {
	expect(isAllowed('admin@x.ch')).toBe(true);
});

it('refuses removed members', () => {
	expect(isAllowed('removed@x.ch')).toBe(false);
});
