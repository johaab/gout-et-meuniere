import { desc, ne } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { canRate } from '#lib/server/rules.js';
import { currentMember } from '#lib/server/member.js';
import type { PageServerLoad } from './$types';
import { visitsCrumb } from '#lib/crumbs.js';
import { expectedRatings } from '#lib/labels.js';
import { visitResult } from '#lib/scores.js';

export const load: PageServerLoad = async ({ locals }) => {
	const visits = await db.query.visit.findMany({
		where: ne(visit.status, 'draft'), // drafts are listed on the profile and admin pages
		orderBy: desc(visit.date),
		with: {
			restaurant: { columns: { id: true, name: true } },
			ratings: true,
			attendees: { columns: { memberId: true } },
			guests: { columns: { memberId: true } }
		}
	});
	const me = currentMember(locals).id;
	return {
		crumbs: [visitsCrumb],
		visits: visits.map((v) => ({
			id: v.id,
			date: v.date,
			status: v.status,
			restaurant: v.restaurant.name,
			ratings: v.ratings.length,
			expected: expectedRatings(v),
			ratedByMe: v.ratings.some((r) => r.memberId === me),
			canRate: canRate(v, me),
			// Finished visits: their overall score.
			score: v.status === 'closed' && v.ratings.length ? visitResult(v.ratings, v).score : null
		}))
	};
};
