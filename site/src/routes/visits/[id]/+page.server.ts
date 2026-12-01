import { error, fail, redirect } from '@sveltejs/kit';
import { eq, inArray } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { member, visit } from '#lib/server/db/schema.js';
import { canManage, getVisit, assertVisible, canRate } from '#lib/server/visits.js';
import { currentMember } from '#lib/server/member.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';
import { ratingAverage } from '#lib/scores.js';

// A draft by its manager, or any visit without ratings by an admin.
const canDelete = (v: Awaited<ReturnType<typeof getVisit>>, locals: App.Locals) =>
	(v.status === 'draft' && canManage(v, locals)) || (locals.isAdmin && v.ratings.length === 0);

async function waitingFor(v: Awaited<ReturnType<typeof getVisit>>) {
	const rated = new Set(v.ratings.map((r) => r.memberId));
	const ids = v.attendees.map((a) => a.memberId).filter((id) => !rated.has(id));
	if (!ids.length) return [];
	const rows = await db.query.member.findMany({
		columns: { id: true, nickname: true },
		where: inArray(member.id, ids)
	});
	return rows.map((c) => ({ id: c.id, nickname: c.nickname }));
}

export const load: PageServerLoad = async ({ params, locals }) => {
	const v = await getVisit(params.id);
	assertVisible(v, locals);
	const me = currentMember(locals).id;
	return {
		crumbs: visitCrumbs(v),
		visit: {
			...v,
			creator: v.creator.nickname,
			// Mine first
			ratings: v.ratings
				// Blind: scores only for my own rating (admins see all on /admin).
				.map((r) =>
					r.memberId === me
						? {
								id: r.id,
								nickname: r.member.nickname,
								mine: true,
								average: ratingAverage(r),
								wouldReturn: r.wouldReturn
							}
						: { id: r.id, nickname: r.member.nickname, mine: false }
				)
				.sort((a, b) => Number(b.mine) - Number(a.mine)),
			expected: v.attendees.length,
			waiting: await waitingFor(v) // attendees who haven't rated yet
		},
		canManage: canManage(v, locals),
		canRate: canRate(v, me),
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
		redirect(303, v.createdBy === currentMember(locals).id ? '/me' : '/admin?tab=visits');
	}
};
