import { error } from '@sveltejs/kit';
import { asc, desc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { ratingAverage } from '#lib/scores.js';
import { member, restaurant, visit } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

const tabs = ['members', 'restaurants', 'visits', 'ratings'] as const;

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const tab = tabs.find((t) => t === url.searchParams.get('tab')) ?? 'members';

	const [members, restaurants, visits] = await Promise.all([
		db.query.member.findMany({
			orderBy: asc(member.nickname),
			with: { ratings: { columns: { id: true } } }
		}),
		db.query.restaurant.findMany({
			orderBy: asc(restaurant.name),
			with: { visits: { columns: { id: true } } }
		}),
		db.query.visit.findMany({
			orderBy: desc(visit.date),
			with: {
				restaurant: { columns: { name: true } },
				creator: { columns: { nickname: true } },
				ratings: { with: { member: { columns: { nickname: true } } } },
				attendees: { columns: { memberId: true } }
			}
		})
	]);

	return {
		crumbs: [{ href: '/admin', label: 'Administration' }],
		tab,
		members: members.map((c) => ({
			id: c.id,
			nickname: c.nickname ?? 'Sans surnom',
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
			creator: v.creator.nickname ?? 'Sans surnom',
			ratings: v.ratings.length,
			expected: v.attendees.length
		})),
		ratings: visits.flatMap((v) =>
			v.ratings.map((r) => ({
				id: r.id,
				visitId: v.id,
				date: v.date,
				restaurant: v.restaurant.name,
				member: r.member.nickname ?? 'Sans surnom',
				average: ratingAverage(r)
			}))
		)
	};
};
