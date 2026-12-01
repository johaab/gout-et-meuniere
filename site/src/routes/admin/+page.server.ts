import { asc, desc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { ratingAverage } from '#lib/scores.js';
import { member, restaurant, visit } from '#lib/server/db/schema.js';
import { displayName } from '#lib/labels.js';
import { adminCrumb } from '#lib/crumbs.js';
import type { PageServerLoad } from './$types';

const tabs = ['members', 'restaurants', 'visits', 'ratings'] as const;

export const load: PageServerLoad = async ({ url }) => {
	const tab = tabs.find((t) => t === url.searchParams.get('tab')) ?? 'members';

	// Only the active tab's table is loaded.
	const [members, restaurants, visits] = await Promise.all([
		tab === 'members'
			? db.query.member.findMany({
					orderBy: asc(member.nickname),
					with: { ratings: { columns: { id: true } } }
				})
			: [],
		tab === 'restaurants'
			? db.query.restaurant.findMany({
					orderBy: asc(restaurant.name),
					with: { visits: { columns: { id: true } } }
				})
			: [],
		tab === 'visits' || tab === 'ratings'
			? db.query.visit.findMany({
					orderBy: desc(visit.date),
					with: {
						restaurant: { columns: { name: true } },
						creator: { columns: { nickname: true } },
						ratings: { with: { member: { columns: { nickname: true } } } },
						attendees: { columns: { memberId: true } }
					}
				})
			: []
	]);

	return {
		crumbs: [adminCrumb()],
		tab,
		members: members.map((c) => ({
			id: c.id,
			nickname: displayName(c.nickname),
			email: c.email,
			ratings: c.ratings.length
		})),
		restaurants: restaurants.map((r) => ({
			id: r.id,
			name: r.name,
			address: r.address,
			visits: r.visits.length
		})),
		visits: visits.map((v) => ({
			id: v.id,
			date: v.date,
			restaurant: v.restaurant.name,
			status: v.status,
			creator: displayName(v.creator.nickname),
			ratings: v.ratings.length,
			expected: v.attendees.length
		})),
		ratings: visits.flatMap((v) =>
			v.ratings.map((r) => ({
				id: r.id,
				visitId: v.id,
				date: v.date,
				restaurant: v.restaurant.name,
				member: displayName(r.member.nickname),
				average: ratingAverage(r)
			}))
		)
	};
};
