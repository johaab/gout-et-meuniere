import { error } from '@sveltejs/kit';
import { asc, desc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { critic, restaurant, visit } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

const tabs = ['members', 'restaurants', 'visits', 'reviews'] as const;

const average = (scores: (number | null)[]) => {
	const given = scores.filter((n): n is number => n !== null);
	return Math.round((given.reduce((a, b) => a + b, 0) / given.length) * 10) / 10;
};

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const tab = tabs.find((t) => t === url.searchParams.get('tab')) ?? 'members';

	const [critics, restaurants, visits] = await Promise.all([
		db.query.critic.findMany({
			orderBy: asc(critic.nickname),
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
				ratings: { with: { critic: { columns: { nickname: true } } } },
				attendees: { columns: { criticId: true } }
			}
		})
	]);

	return {
		crumbs: [{ href: '/admin', label: 'Administration' }],
		tab,
		members: critics.map((c) => ({
			id: c.id,
			nickname: c.nickname ?? 'Sans surnom',
			email: c.email,
			reviews: c.ratings.length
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
			reviews: v.ratings.length,
			expected: v.attendees.length
		})),
		reviews: visits.flatMap((v) =>
			v.ratings.map((r) => ({
				id: r.id,
				visitId: v.id,
				date: v.date,
				restaurant: v.restaurant.name,
				critic: r.critic.nickname ?? 'Sans surnom',
				average: average([r.fish, r.fries, r.sides, r.quantity, r.value, r.service])
			}))
		)
	};
};
