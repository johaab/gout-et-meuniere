import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { rating } from '#lib/server/db/schema.js';
import { currentMember } from '#lib/server/member.js';
import { displayName } from '#lib/labels.js';
import { ratingAverage, visitResult } from '#lib/scores.js';
import { adminCrumb } from '#lib/crumbs.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const r = await db.query.rating.findFirst({
		where: eq(rating.id, Number(params.id)),
		with: {
			member: { columns: { nickname: true, kind: true } },
			destiny: { columns: { label: true } },
			visit: { with: { restaurant: { columns: { name: true } } } }
		}
	});
	if (!r) error(404, 'Avis introuvable');
	const author = displayName(r.member.nickname, r.member.kind);
	return {
		crumbs: [adminCrumb('ratings'), { href: `/admin/ratings/${r.id}`, label: `Avis de ${author}` }],
		rating: {
			id: r.id,
			author,
			// The rating form belongs to its author, editable while the visit is open.
			editable: r.memberId === currentMember(locals).id && r.visit.status === 'open',
			visit: { id: r.visitId, date: r.visit.date, restaurant: r.visit.restaurant.name },
			score: ratingAverage(r),
			criteria: visitResult([r], r.visit).criteria,
			fillets: r.filletCount,
			destiny: r.destiny?.label ?? null,
			comment: r.comment
		}
	};
};

export const actions: Actions = {
	delete: async ({ params }) => {
		await db.delete(rating).where(eq(rating.id, Number(params.id)));
		redirect(303, '/admin?tab=ratings');
	}
};
