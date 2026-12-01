import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { rating } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const r = await db.query.rating.findFirst({
		where: eq(rating.id, Number(params.id)),
		with: {
			critic: { columns: { nickname: true } },
			visit: { with: { restaurant: { columns: { name: true } } } },
			destiny: { columns: { label: true } }
		}
	});
	if (!r) error(404, 'Critique introuvable');
	const author = r.critic.nickname ?? 'Sans surnom';
	return {
		crumbs: [
			{ href: '/admin?tab=reviews', label: 'Administration' },
			{ href: `/admin/reviews/${r.id}`, label: `Critique de ${author}` }
		],
		review: {
			id: r.id,
			author,
			// The review form belongs to its author, editable while the visit is open.
			editable: r.criticId === locals.critic!.id && r.visit.status === 'open',
			visit: { id: r.visitId, date: r.visit.date, restaurant: r.visit.restaurant.name },
			scores: {
				fish: r.fish,
				fries: r.fries,
				sides: r.sides,
				quantity: r.quantity,
				value: r.value,
				service: r.service
			},
			filletCount: r.filletCount,
			wouldReturn: r.wouldReturn,
			destiny: r.destiny?.label ?? null,
			comment: r.comment
		}
	};
};

export const actions: Actions = {
	delete: async ({ locals, params }) => {
		if (!locals.isAdmin) error(403, 'Réservé aux admins.');
		await db.delete(rating).where(eq(rating.id, Number(params.id)));
		redirect(303, '/admin?tab=reviews');
	}
};
