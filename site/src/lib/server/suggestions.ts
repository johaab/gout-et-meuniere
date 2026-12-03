import { count, lt } from 'drizzle-orm';
import { db } from './db/index.js';
import { restaurantSuggestion } from './db/schema.js';

export const MAX_PENDING = 20; // beyond, the form refuses until an admin catches up
export const RETENTION_DAYS = 180;

/** Deletes suggestions nobody handled within the retention period. */
export async function deleteExpiredSuggestions() {
	const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000);
	await db.delete(restaurantSuggestion).where(lt(restaurantSuggestion.createdAt, cutoff));
}

export async function pendingSuggestions() {
	const [row] = await db.select({ n: count() }).from(restaurantSuggestion);
	return row.n;
}

/** Comparable form of a name or address: no case, accents, punctuation or extra spaces. */
export const normalize = (text: string) =>
	text
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim();

/** A restaurant or a pending suggestion with the same name or address. */
export async function alreadyKnown(name: string, address: string) {
	const [restaurants, pending] = await Promise.all([
		db.query.restaurant.findMany({ columns: { name: true, address: true } }),
		db.query.restaurantSuggestion.findMany({ columns: { name: true, address: true } })
	]);
	const [n, a] = [normalize(name), normalize(address)];
	return [...restaurants, ...pending].some(
		(r) => normalize(r.name) === n || (r.address !== null && normalize(r.address) === a)
	);
}
