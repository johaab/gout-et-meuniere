import { env } from 'cloudflare:workers';
import { beforeEach, expect, it } from 'vitest';
import { isAdmin, isAllowed, nicknameKey } from './member.js';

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

it('accepts lists written as JSON or with stray quotes', () => {
	Object.assign(env, {
		MEMBER_EMAILS: '["a@x.ch" , ["b@x.ch"] , "c@x.ch" , d@x.ch"]',
		ADMIN_EMAILS: "['Admin@x.ch']"
	});
	for (const email of ['a@x.ch', 'b@x.ch', 'c@x.ch', 'd@x.ch']) expect(isAllowed(email)).toBe(true);
	expect(isAdmin('admin@x.ch')).toBe(true);
});

it('compares nicknames ignoring case, accents included', () => {
	expect(nicknameKey('Élodie')).toBe(nicknameKey('élodie'));
	expect(nicknameKey('Élodie')).toBe(nicknameKey('Élodie')); // same letter, composed differently
	expect(nicknameKey('Elodie')).not.toBe(nicknameKey('Élodie'));
});
