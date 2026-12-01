import { desc, ne } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';
import { visitsCrumb } from '#lib/crumbs.js';

export const load: PageServerLoad = async ({ locals }) => {
	const visits = await db.query.visit.findMany({
		where: ne(visit.status, 'draft'), // drafts are listed on the profile and admin pages
		orderBy: desc(visit.date),
		with: {
			restaurant: { columns: { name: true } },
			ratings: { columns: { criticId: true } },
			attendees: { columns: { criticId: true } }
		}
	});
	const me = locals.critic!.id;
	return {
		crumbs: [visitsCrumb],
		visits: visits.map((v) => ({
			id: v.id,
			date: v.date,
			status: v.status,
			restaurant: v.restaurant.name,
			reviews: v.ratings.length,
			expected: v.attendees.length,
			reviewedByMe: v.ratings.some((r) => r.criticId === me)
		}))
	};
};
