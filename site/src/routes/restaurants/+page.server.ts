import { asc } from 'drizzle-orm';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurant } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const restaurants = await db.query.restaurant.findMany({
		orderBy: asc(restaurant.name),
		with: { visits: { columns: { status: true } } }
	});
	return {
		crumbs: [restaurantsCrumb],
		restaurants: restaurants.map((r) => ({
			id: r.id,
			name: r.name,
			address: r.address,
			visits: r.visits.filter((v) => v.status !== 'draft').length
		}))
	};
};
