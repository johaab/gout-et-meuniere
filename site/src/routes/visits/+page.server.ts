import { desc, ne } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { canRate } from '#lib/server/rules.js';
import { currentMember } from '#lib/server/member.js';
import type { PageServerLoad } from './$types';
import { visitsCrumb } from '#lib/crumbs.js';
import { expectedRatings } from '#lib/labels.js';
import { verdict } from '#lib/ranking.js';
import { race } from '#lib/server/rankings.js';
import { visitResult } from '#lib/scores.js';

export const load: PageServerLoad = async ({ locals }) => {
	const [visits, ranked] = await Promise.all([
		db.query.visit.findMany({
			where: ne(visit.status, 'draft'), // drafts are listed on the profile and admin pages
			orderBy: desc(visit.date),
			with: {
				restaurant: { columns: { id: true, name: true } },
				ratings: { with: { destiny: { columns: { position: true, label: true } } } },
				attendees: { columns: { memberId: true } },
				guests: { columns: { memberId: true } }
			}
		}),
		race()
	]);
	const rank = new Map(ranked.map((r) => [r.id, r.rank]));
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
			// Finished visits: the visit's score and destiny, the restaurant's place in the race.
			result:
				v.status === 'closed' && v.ratings.length
					? {
							score: visitResult(v.ratings).score,
							rank: rank.get(v.restaurant.id),
							destiny: verdict(v.ratings.map((r) => r.destiny))?.label
						}
					: null
		}))
	};
};
