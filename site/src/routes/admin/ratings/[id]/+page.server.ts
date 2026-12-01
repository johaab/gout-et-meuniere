import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { friesApply } from '#lib/enums.js';
import { db } from '#lib/server/db/index.js';
import { listDestinyAnswers, toRatingValues } from '#lib/server/ratings.js';
import { rating } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const r = await db.query.rating.findFirst({
		where: eq(rating.id, Number(params.id)),
		with: {
			member: { columns: { nickname: true } },
			visit: { with: { restaurant: { columns: { name: true } } } }
		}
	});
	if (!r) error(404, 'Avis introuvable');
	const author = r.member.nickname ?? 'Sans surnom';
	return {
		crumbs: [
			{ href: '/admin?tab=ratings', label: 'Administration' },
			{ href: `/admin/ratings/${r.id}`, label: `Avis de ${author}` }
		],
		destinyAnswers: await listDestinyAnswers(),
		rating: {
			id: r.id,
			author,
			// The rating form belongs to its author, editable while the visit is open.
			editable: r.memberId === locals.member!.id && r.visit.status === 'open',
			visit: { id: r.visitId, date: r.visit.date, restaurant: r.visit.restaurant.name },
			values: toRatingValues(r),
			friesApply: friesApply(r.visit.sides)
		}
	};
};

export const actions: Actions = {
	delete: async ({ locals, params }) => {
		if (!locals.isAdmin) error(403, 'Réservé aux admins.');
		await db.delete(rating).where(eq(rating.id, Number(params.id)));
		redirect(303, '/admin?tab=ratings');
	}
};
