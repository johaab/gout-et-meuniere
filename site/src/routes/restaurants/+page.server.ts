import { asc } from 'drizzle-orm';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurant } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const restaurants = await db.query.restaurant.findMany({
		orderBy: asc(restaurant.name),
		with: { visits: { columns: { status: true } } }
	});
	return {
		crumbs: [restaurantsCrumb],
		view: url.searchParams.get('view') === 'map' ? 'map' : 'list',
		description: 'Les restaurants qui servent des filets de perche à midi autour de Lausanne.',
		restaurants: restaurants.map((r) => ({
			id: r.id,
			name: r.name,
			address: r.address,
			website: r.website,
			lat: r.lat,
			lng: r.lng,
			// Visits are members-only: anonymous visitors don't even get the count.
			visits: locals.loggedIn ? r.visits.filter((v) => v.status !== 'draft').length : null
		}))
	};
};
