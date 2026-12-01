import { error, fail, redirect } from '@sveltejs/kit';
import { eq, inArray } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { member, visit } from '#lib/server/db/schema.js';
import { canManage, getVisit } from '#lib/server/visits.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';
import { reviewAverage } from '#lib/scores.js';

// A draft by its manager, or any visit without reviews by an admin.
const canDelete = (v: Awaited<ReturnType<typeof getVisit>>, locals: App.Locals) =>
	(v.status === 'draft' && canManage(v, locals)) || (locals.isAdmin && v.ratings.length === 0);

async function waitingFor(v: Awaited<ReturnType<typeof getVisit>>) {
	const reviewed = new Set(v.ratings.map((r) => r.memberId));
	const ids = v.attendees.map((a) => a.memberId).filter((id) => !reviewed.has(id));
	if (!ids.length) return [];
	const rows = await db.query.member.findMany({
		columns: { id: true, nickname: true },
		where: inArray(member.id, ids)
	});
	return rows.map((c) => ({ id: c.id, nickname: c.nickname }));
}

export const load: PageServerLoad = async ({ params, locals }) => {
	const v = await getVisit(params.id);
	const me = locals.member!.id;
	return {
		crumbs: visitCrumbs(v),
		visit: {
			...v,
			creator: v.creator.nickname,
			// Mine first
			ratings: v.ratings
				.map((r) => ({
					id: r.id,
					nickname: r.member.nickname,
					mine: r.memberId === me,
					average: reviewAverage(r),
					wouldReturn: r.wouldReturn
				}))
				.sort((a, b) => Number(b.mine) - Number(a.mine)),
			expected: v.attendees.length,
			waiting: await waitingFor(v) // attendees who haven't reviewed yet
		},
		canManage: canManage(v, locals),
		deletable: canDelete(v, locals),
		isAdmin: locals.isAdmin
	};
};

export const actions: Actions = {
	// draft → open (manager), open → closed (manager), closed → open (admin only).
	status: async ({ params, locals, request }) => {
		const v = await getVisit(params.id);
		const to = (await request.formData()).get('to');
		const allowed =
			(to === 'open' && v.status === 'draft' && canManage(v, locals)) ||
			(to === 'closed' && v.status === 'open' && canManage(v, locals)) ||
			(to === 'open' && v.status === 'closed' && locals.isAdmin);
		if (!allowed) return fail(403, { error: 'Action non autorisée.' });
		await db.update(visit).set({ status: to }).where(eq(visit.id, v.id));
	},
	delete: async ({ params, locals }) => {
		const v = await getVisit(params.id);
		if (!canDelete(v, locals)) error(403, 'Action non autorisée.');
		await db.delete(visit).where(eq(visit.id, v.id));
		redirect(303, '/me');
	}
};
