import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurant } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const r = await db.query.restaurant.findFirst({
		where: eq(restaurant.id, Number(params.id)),
		with: { visits: { with: { ratings: { columns: { id: true } } } } }
	});
	if (!r) error(404, 'Restaurant introuvable');
	return {
		crumbs: [restaurantsCrumb, { href: `/restaurants/${r.id}`, label: r.name }],
		restaurant: { id: r.id, name: r.name, address: r.address, website: r.website },
		visits: r.visits
			.filter((v) => v.status !== 'draft')
			.map((v) => ({ id: v.id, date: v.date, status: v.status, reviews: v.ratings.length }))
			.sort((a, b) => b.date.localeCompare(a.date))
	};
};
