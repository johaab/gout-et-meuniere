import { env } from 'cloudflare:workers';
import { beforeEach, expect, it } from 'vitest';
import { accessTodo, restaurantTodo } from './todo.js';

beforeEach(() => {
	Object.assign(env, { ADMIN_EMAILS: 'admin@x.ch', MEMBER_EMAILS: 'a@x.ch' });
});

const m = (email: string | null, deactivated = false, kind = 'member') => ({
	kind,
	email,
	deactivatedAt: deactivated ? new Date() : null
});

it('asks to add active members missing from the list, and to remove deactivated ones', () => {
	expect(accessTodo(m('new@x.ch'))).toBe('add');
	expect(accessTodo(m('a@x.ch'))).toBeNull();
	expect(accessTodo(m('a@x.ch', true))).toBe('remove');
	expect(accessTodo(m('gone@x.ch', true))).toBeNull();
});
it('ignores guests and admins', () => {
	expect(accessTodo(m(null, false, 'guest'))).toBeNull();
	expect(accessTodo(m('admin@x.ch', true))).toBeNull();
});

it('flags restaurants without an address or one the map could not find', () => {
	expect(restaurantTodo({ address: null, unplaced: false })).toBe('address');
	expect(restaurantTodo({ address: 'Rue Centrale 9, 1003 Lausanne', unplaced: true })).toBe(
		'unplaced'
	);
	expect(restaurantTodo({ address: 'Rue Centrale 9, 1003 Lausanne', unplaced: false })).toBe(null);
});
