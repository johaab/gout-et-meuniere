import { error, fail } from '@sveltejs/kit';
import { friesApply } from '#lib/enums.js';
import { findInvite } from '#lib/server/guests.js';
import { listDestinyAnswers, saveRating, toRatingValues } from '#lib/server/ratings.js';
import { getVisit } from '#lib/server/visits.js';
import type { Actions, PageServerLoad } from './$types';

// Public, no login: the link itself is the key. The author always comes from the link,
// never from the form, so a guest can only rate as themselves, and only this visit.
async function invited(token: string) {
	const invite = await findInvite(token);
	if (!invite) error(404, 'Ce lien n’est pas ou plus valable.');
	return { guest: invite.member, visit: await getVisit(String(invite.visitId)) };
}

export const load: PageServerLoad = async ({ params, url }) => {
	const { guest, visit: v } = await invited(params.token);
	const mine = v.ratings.find((r) => r.memberId === guest.id);
	return {
		crumbs: [{ href: url.pathname, label: 'Mon avis' }],
		guest: guest.nickname!,
		visit: {
			date: v.date,
			price: v.priceChf,
			origin: v.perchOrigin,
			open: v.status === 'open',
			friesApply: friesApply(v.sides),
			restaurant: v.restaurant.name
		},
		destinyAnswers: await listDestinyAnswers(),
		values: mine && toRatingValues(mine)
	};
};

export const actions: Actions = {
	default: async ({ params, request }) => {
		const { guest, visit: v } = await invited(params.token);
		if (v.status !== 'open') {
			return fail(403, {
				error: 'La visite vient d’être fermée, ton avis n’a pas pu être enregistré.'
			});
		}
		return (await saveRating(v, guest.id, request)) ?? { saved: true };
	}
};
