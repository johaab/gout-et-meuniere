import { fail, redirect } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { friesApply } from '#lib/enums.js';
import { db } from '#lib/server/db/index.js';
import { destinyAnswer, rating } from '#lib/server/db/schema.js';
import { fieldErrors, formValues, reviewSchema } from '#lib/server/validation.js';
import { getVisit } from '#lib/server/visits.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';

export const load: PageServerLoad = async ({ params, locals }) => {
	const v = await getVisit(params.id);
	const mine = v.ratings.find((r) => r.criticId === locals.critic!.id);
	const asText = (n: number | null | undefined) => (n == null ? '' : String(n));
	const destinyAnswers = await db.query.destinyAnswer.findMany({
		columns: { id: true, label: true },
		orderBy: asc(destinyAnswer.position)
	});
	return {
		destinyAnswers,
		crumbs: [...visitCrumbs(v), { href: `/visits/${v.id}/review`, label: 'Ma critique' }],
		visit: {
			id: v.id,
			date: v.date,
			status: v.status,
			friesApply: friesApply(v.sides),
			restaurant: v.restaurant.name
		},
		values: mine && {
			fish: asText(mine.fish),
			fries: asText(mine.fries),
			sides: asText(mine.sides),
			quantity: asText(mine.quantity),
			value: asText(mine.value),
			service: asText(mine.service),
			filletCount: asText(mine.filletCount),
			wouldReturn: mine.wouldReturn,
			comment: mine.comment ?? '',
			destinyId: asText(mine.destinyId)
		}
	};
};

export const actions: Actions = {
	default: async ({ params, locals, request }) => {
		const v = await getVisit(params.id);
		if (v.status !== 'open')
			return fail(403, { error: 'Cette visite n’est pas ouverte aux critiques.' });

		const values = formValues(await request.formData()) as Record<string, string>; // no multi-value fields
		const parsed = reviewSchema.safeParse(values);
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
			.values({ ...data, visitId: v.id, criticId: locals.critic!.id })
			.onConflictDoUpdate({ target: [rating.visitId, rating.criticId], set: data });
		redirect(303, `/visits/${v.id}`);
	}
};
