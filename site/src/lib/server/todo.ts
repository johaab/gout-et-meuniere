import { eq, isNull, or } from 'drizzle-orm';
import { db } from './db/index.js';
import { member, restaurant } from './db/schema.js';
import { isAdmin, isAllowed } from './member.js';
import { pendingSuggestions } from './suggestions.js';

type Member = { kind: string; email: string | null; deactivatedAt: Date | null };

/**
 * What MEMBER_EMAILS still needs for this member: their email added (active, not listed),
 * removed (deactivated, still listed), or nothing.
 */
export function accessTodo(m: Member): 'add' | 'remove' | null {
	if (m.kind !== 'member' || !m.email) return null;
	const listed = isAllowed(m.email);
	if (m.deactivatedAt) return listed && !isAdmin(m.email) ? 'remove' : null;
	return listed ? null : 'add';
}

/** What a restaurant still needs: an address, or one the map can find. */
export function restaurantTodo(r: {
	address: string | null;
	unplaced: boolean;
}): 'address' | 'unplaced' | null {
	if (!r.address) return 'address';
	return r.unplaced ? 'unplaced' : null;
}

/** What waits for an admin: access lists to update, restaurants to fix, suggestions to review. */
export async function adminTodo() {
	const [members, restaurants, suggestions] = await Promise.all([
		db.query.member.findMany({
			columns: { kind: true, email: true, deactivatedAt: true },
			where: eq(member.kind, 'member')
		}),
		db.$count(restaurant, or(isNull(restaurant.address), eq(restaurant.unplaced, true))),
		pendingSuggestions()
	]);
	return { access: members.filter((m) => accessTodo(m)).length, restaurants, suggestions };
}
