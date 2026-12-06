import { fail } from '@sveltejs/kit';
import { asc, eq } from 'drizzle-orm';
import { friesApply } from '../enums.js';
import { db } from './db/index.js';
import { destinyAnswer, rating } from './db/schema.js';
import { fieldErrors, formValues, ratingSchema } from './validation.js';

export const listDestinyAnswers = () =>
	db.query.destinyAnswer.findMany({
		columns: { id: true, label: true },
		orderBy: asc(destinyAnswer.position)
	});

const asText = (n: number | null | undefined) => (n == null ? '' : String(n));

/** Rating row → values for RatingFields. */
export const toRatingValues = (r: typeof rating.$inferSelect) => ({
	fish: asText(r.fish),
	fries: asText(r.fries),
	sides: asText(r.sides),
	quantity: asText(r.quantity),
	value: asText(r.value),
	service: asText(r.service),
	filletCount: asText(r.filletCount),
	wouldReturn: r.wouldReturn,
	comment: r.comment ?? '',
	destinyId: asText(r.destinyId)
});

/** Validates and saves a member's or guest's rating of a visit. Returns a fail() or null. */
export async function saveRating(
	v: { id: number; sides: string[] | null },
	memberId: number,
	request: Request
) {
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
		.values({ ...data, visitId: v.id, memberId })
		.onConflictDoUpdate({ target: [rating.visitId, rating.memberId], set: data });
	return null;
}
