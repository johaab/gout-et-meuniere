import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { getVisit } from '#lib/server/visits.js';
import { canManage, assertVisible, canRate } from '#lib/server/rules.js';
import { currentMember } from '#lib/server/member.js';
import { displayName, expectedRatings } from '#lib/labels.js';
import { findOrCreateGuest, listGuests, removeInvite, renewInvite } from '#lib/server/guests.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';
import { ratingAverage, visitResult } from '#lib/scores.js';
import { verdict } from '#lib/ranking.js';
import { race } from '#lib/server/rankings.js';

// A draft by its manager, or any visit without ratings by an admin.
const canDelete = (v: Awaited<ReturnType<typeof getVisit>>, locals: App.Locals) =>
	(v.status === 'draft' && canManage(v, locals)) || (locals.isAdmin && v.ratings.length === 0);

// Guests are invited by the visit's manager, until it closes.
const canInvite = (v: Awaited<ReturnType<typeof getVisit>>, locals: App.Locals) =>
	v.status !== 'closed' && canManage(v, locals);

export const load: PageServerLoad = async ({ params, locals }) => {
	const v = await getVisit(params.id);
	assertVisible(v, locals);
	const me = currentMember(locals).id;
	const closed = v.status === 'closed' && v.ratings.length > 0;
	const mine = v.ratings.find((r) => r.memberId === me);
	const rank = closed ? (await race()).find((r) => r.id === v.restaurant.id)?.rank : undefined;
	const invited = v.guests.map((g) => ({
		id: g.memberId,
		nickname: g.member.nickname!, // guests always have one
		rated: v.ratings.some((r) => r.memberId === g.memberId)
	}));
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
						: { id: r.id, nickname: displayName(r.member.nickname, r.member.kind), mine: false }
				)
				.sort((a, b) => Number(b.mine) - Number(a.mine)),
			expected: expectedRatings(v),
			// Revealed once the visit is closed: the ratings are blind until then.
			result: closed
				? {
						...visitResult(v.ratings, v),
						count: v.ratings.length,
						rank,
						destiny: verdict(v.ratings.map((r) => r.destiny))?.label,
						mine: mine && { average: ratingAverage(mine), wouldReturn: mine.wouldReturn },
						comments: v.ratings
							.filter((r) => r.comment?.trim())
							.map((r) => ({
								id: r.id,
								nickname: displayName(r.member.nickname, r.member.kind),
								text: r.comment!.trim()
							}))
					}
				: null,
			// Attendees and guests who haven't rated yet
			waiting: [
				...v.attendees
					.filter((a) => !v.ratings.some((r) => r.memberId === a.memberId))
					.map((a) => ({ id: a.memberId, nickname: displayName(a.member.nickname) })),
				...invited
					.filter((g) => !g.rated)
					.map((g) => ({ id: g.id, nickname: displayName(g.nickname, 'guest') }))
			]
		},
		// Managers only: who is invited, and past guests to pick from.
		guests: canInvite(v, locals)
			? {
					invited,
					known: (await listGuests())
						.filter((g) => !invited.some((i) => i.id === g.id))
						.map((g) => g.nickname!)
				}
			: null,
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
	// Invites a past or new guest, or renews a guest's link: returns the link, shown once.
	invite: async ({ params, locals, request, url }) => {
		const v = await getVisit(params.id);
		if (!canInvite(v, locals)) return fail(403, { error: 'Action non autorisée.' });
		const data = await request.formData();
		const guestId = Number(data.get('guestId'));
		const guest = guestId
			? v.guests.find((g) => g.memberId === guestId) && { id: guestId }
			: await findOrCreateGuest(String(data.get('nickname') ?? ''));
		if (!guest) return fail(404, { error: 'Invité introuvable.' });
		if ('error' in guest) return fail(400, { guestError: guest.error });
		const token = await renewInvite(v.id, guest.id);
		return { link: { guestId: guest.id, url: `${url.origin}/invite/${token}` } };
	},
	uninvite: async ({ params, locals, request }) => {
		const v = await getVisit(params.id);
		if (!canInvite(v, locals)) return fail(403, { error: 'Action non autorisée.' });
		const guestId = Number((await request.formData()).get('guestId'));
		// Once they rated, a guest stays: their avis is part of the expected total.
		if (v.ratings.some((r) => r.memberId === guestId)) {
			return fail(409, { error: 'Cet invité a déjà donné son avis.' });
		}
		await removeInvite(v.id, guestId);
	},
	delete: async ({ params, locals }) => {
		const v = await getVisit(params.id);
		if (!canDelete(v, locals)) error(403, 'Action non autorisée.');
		await db.delete(visit).where(eq(visit.id, v.id));
		redirect(303, v.createdBy === currentMember(locals).id ? '/me' : '/admin?tab=visits');
	}
};
