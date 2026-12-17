import { fail, redirect } from '@sveltejs/kit';
import { friesApply } from '#lib/enums.js';
import { listDestinyAnswers, saveRating, toRatingValues } from '#lib/server/ratings.js';
import { getVisit } from '#lib/server/visits.js';
import { assertVisible, canRate } from '#lib/server/rules.js';
import { currentMember } from '#lib/server/member.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';

export const load: PageServerLoad = async ({ params, locals }) => {
	const [v, destinyAnswers] = await Promise.all([getVisit(params.id), listDestinyAnswers()]);
	assertVisible(v, locals);
	const mine = v.ratings.find((r) => r.memberId === currentMember(locals).id);
	return {
		destinyAnswers,
		crumbs: [...visitCrumbs(v), { href: `/visits/${v.id}/rating`, label: 'Mon avis' }],
		visit: {
			id: v.id,
			date: v.date,
			price: v.priceChf,
			status: v.status,
			canRate: canRate(v, currentMember(locals).id),
			friesApply: friesApply(v.sides),
			restaurant: v.restaurant.name
		},
		values: mine && toRatingValues(mine)
	};
};

export const actions: Actions = {
	default: async ({ params, locals, request }) => {
		const v = await getVisit(params.id);
		if (!canRate(v, currentMember(locals).id)) {
			return fail(403, { error: 'Cette visite n’est pas ouverte à ton avis.' });
		}

		const failed = await saveRating(v, currentMember(locals).id, request);
		if (failed) return failed;
		redirect(303, `/visits/${v.id}?avis=enregistre`); // the visit page thanks you
	}
};
