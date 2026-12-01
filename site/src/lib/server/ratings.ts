import { asc } from 'drizzle-orm';
import { db } from './db/index.js';
import { destinyAnswer, rating } from './db/schema.js';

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
