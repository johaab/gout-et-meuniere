import { and, ne, sql } from 'drizzle-orm';
import { db } from './db/index.js';
import { restaurant } from './db/schema.js';

/** Another restaurant with the same name, ignoring case. */
export const nameTaken = async (name: string, ownId?: number) =>
	Boolean(
		await db.query.restaurant.findFirst({
			where: and(
				sql`lower(${restaurant.name}) = lower(${name})`,
				ownId ? ne(restaurant.id, ownId) : undefined
			)
		})
	);
