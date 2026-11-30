import { error } from '@sveltejs/kit';
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { critic, visit } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const [drafts, critics] = await Promise.all([
		db.query.visit.findMany({
			where: eq(visit.status, 'draft'),
			orderBy: desc(visit.date),
			with: { restaurant: { columns: { name: true } }, creator: { columns: { nickname: true } } }
		}),
		db.query.critic.findMany({
			orderBy: asc(critic.nickname),
			with: { ratings: { columns: { id: true } } }
		})
	]);
	return {
		crumbs: [{ href: '/admin', label: 'Administration' }],
		drafts: drafts.map((d) => ({
			id: d.id,
			date: d.date,
			restaurant: d.restaurant.name,
			creator: d.creator.nickname
		})),
		critics: critics.map((c) => ({
			id: c.id,
			nickname: c.nickname,
			email: c.email,
			reviews: c.ratings.length
		}))
	};
};
