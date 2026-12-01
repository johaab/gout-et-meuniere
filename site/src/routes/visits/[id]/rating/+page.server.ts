import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { friesApply } from '#lib/enums.js';
import { db } from '#lib/server/db/index.js';
import { destinyAnswer, rating } from '#lib/server/db/schema.js';
import { fieldErrors, formValues, ratingSchema } from '#lib/server/validation.js';
import { listDestinyAnswers, toRatingValues } from '#lib/server/ratings.js';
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

		const values = formValues(await request.formData()) as Record<string, string>; // no multi-value fields
		const parsed = ratingSchema.safeParse(values);
		const friesMissing = Boolean(v.sides?.includes('fries')) && !values.fries; // fries known served
		if (!parsed.success || friesMissing) {
			const errors = parsed.success ? {} : fieldErrors(parsed.error);
			if (friesMissing) errors.fries = 'Choisis une note de 1 à 5.';
			return fail(400, { values, errors });
		}

		const answer = await db.query.destinyAnswer.findFirst({
			where: eq(destinyAnswer.id, parsed.data.destinyId)
		});
		if (!answer) return fail(400, { values, errors: { destinyId: 'Choisis une réponse.' } });

		const data = { ...parsed.data, fries: friesApply(v.sides) ? parsed.data.fries : null };
		await db
			.insert(rating)
			.values({ ...data, visitId: v.id, memberId: currentMember(locals).id })
			.onConflictDoUpdate({ target: [rating.visitId, rating.memberId], set: data });
		redirect(303, `/visits/${v.id}`);
	}
};
