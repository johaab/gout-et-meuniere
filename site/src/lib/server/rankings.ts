import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { visit } from './db/schema.js';
import { rankRestaurants } from '#lib/ranking.js';

/** The race: closed visits only, so fish don't move while friends are still rating. */
export async function race() {
	const visits = await db.query.visit.findMany({
		where: eq(visit.status, 'closed'),
		columns: { id: true, priceChf: true, perchOrigin: true },
		with: {
			restaurant: { columns: { id: true, name: true } },
			ratings: {
				columns: {
					fish: true,
					fries: true,
					sides: true,
					quantity: true,
					service: true,
					wouldReturn: true
				},
				with: { destiny: { columns: { position: true, label: true } } }
			}
		}
	});
	return rankRestaurants(visits);
}
