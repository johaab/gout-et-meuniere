const round1 = (n: number) => Math.round(n * 10) / 10;

/** Average of the given scores (nulls ignored), one decimal. */
export const average = (scores: (number | null)[]) => {
	const given = scores.filter((n): n is number => n !== null);
	return given.length ? round1(given.reduce((a, b) => a + b, 0) / given.length) : 0;
};

export type Scores = {
	fish: number;
	fries: number | null;
	sides: number;
	quantity: number;
	value: number;
	service: number;
};

// It's a filet de perche ranking: the fillets count double. Fries only when scored.
const WEIGHTS: Record<keyof Scores, number> = {
	fish: 2,
	fries: 1,
	sides: 1,
	quantity: 1,
	value: 1,
	service: 1
};

/** Weighted score of one avis, unrounded (for further averaging). */
export function ratingScore(r: Scores) {
	let sum = 0;
	let weight = 0;
	for (const [key, w] of Object.entries(WEIGHTS) as [keyof Scores, number][]) {
		if (r[key] === null) continue;
		sum += r[key] * w;
		weight += w;
	}
	return sum / weight;
}

/** The score shown for one avis, one decimal. */
export const ratingAverage = (r: Scores) => round1(ratingScore(r));
