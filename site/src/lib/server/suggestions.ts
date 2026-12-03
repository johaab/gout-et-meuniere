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
