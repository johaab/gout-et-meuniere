import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { getVisit } from '#lib/server/visits.js';
import { canManage, assertVisible, canRate } from '#lib/server/rules.js';
import { currentMember } from '#lib/server/member.js';
import { displayName } from '#lib/labels.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';
import { ratingAverage } from '#lib/scores.js';

// A draft by its manager, or any visit without ratings by an admin.
const canDelete = (v: Awaited<ReturnType<typeof getVisit>>, locals: App.Locals) =>
	(v.status === 'draft' && canManage(v, locals)) || (locals.isAdmin && v.ratings.length === 0);

export const load: PageServerLoad = async ({ params, locals }) => {
	const v = await getVisit(params.id);
	assertVisible(v, locals);
	const me = currentMember(locals).id;
	return {
		crumbs: visitCrumbs(v),
		// Explicit fields: nothing else from the rows reaches the browser.
		visit: {
			id: v.id,
			date: v.date,
			status: v.status,
			priceChf: v.priceChf,
			perchOrigin: v.perchOrigin,
			preparation: v.preparation,
			preparationOther: v.preparationOther,
			fishSauce: v.fishSauce,
			fishSauceOther: v.fishSauceOther,
			dipSauces: v.dipSauces,
			dipSaucesOther: v.dipSaucesOther,
			sides: v.sides,
			sidesOther: v.sidesOther,
			starter: v.starter,
			starterOther: v.starterOther,
			restaurant: v.restaurant,
			creator: displayName(v.creator.nickname),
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
			// Attendees who haven't rated yet
			waiting: v.attendees
				.filter((a) => !v.ratings.some((r) => r.memberId === a.memberId))
				.map((a) => ({ id: a.memberId, nickname: a.member.nickname }))
		},
		canManage: canManage(v, locals),
		canRate: canRate(v, me),
		deletable: canDelete(v, locals)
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
