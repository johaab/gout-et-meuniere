import { error } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { critic, visit } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const found = await db.query.critic.findFirst({
		where: eq(critic.id, Number(params.id)),
		with: {
			ratings: {
				with: {
					visit: { with: { restaurant: { columns: { name: true } } } },
					destiny: { columns: { label: true } }
				}
			}
		}
	});
	if (!found) error(404, 'Critique introuvable');
	const visits = await db.query.visit.findMany({
		where: eq(visit.createdBy, found.id),
		orderBy: desc(visit.date),
		with: { restaurant: { columns: { name: true } } }
	});
	const name = found.nickname ?? 'Sans surnom';
	return {
		crumbs: [
			{ href: '/admin', label: 'Administration' },
			{ href: `/admin/critics/${found.id}`, label: name }
		],
		critic: { name, email: found.email, since: found.createdAt.toISOString().slice(0, 10) },
		reviews: found.ratings
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				fish: r.fish,
				wouldReturn: r.wouldReturn,
				destiny: r.destiny?.label ?? null,
				comment: r.comment
			}))
			.sort((a, b) => b.date.localeCompare(a.date)),
		visits: visits.map((v) => ({
			id: v.id,
			restaurant: v.restaurant.name,
			date: v.date,
			status: v.status
		}))
	};
};
