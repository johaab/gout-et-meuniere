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
	service: number;
	wouldReturn: 'yes' | 'maybe' | 'no';
};

/** Y retourner: no 1, mouais 3, yes 5. */
export const returnScore = { no: 1, maybe: 3, yes: 5 } as const;

/** What the site scores itself, from the visit: the plate's price and the perch's origin. */
export type VisitFacts = { priceChf: number | null; perchOrigin: string | null };

/** CHF 22 or less: 5, then 4, 3, 2, and 1 from CHF 40 or when unknown. */
export const priceScore = (chf: number | null) =>
	chf === null ? 1 : chf <= 22 ? 5 : chf <= 27 ? 4 : chf <= 32 ? 3 : chf <= 39 ? 2 : 1;

const NEIGHBOURS = ['DE', 'FR', 'IT', 'AT', 'LI'];
const EUROPE = ['EE', 'PL', 'FI', 'LT', 'LV', 'SE', 'IE', 'NL', 'BE', 'DK', 'NO', 'CZ', 'HU'];
/** Swiss perch: 5, neighbours: 4, rest of Europe: 3, farther or unknown: 1. */
export const originScore = (code: string | null) =>
	code === null
		? 1
		: code === 'CH'
			? 5
			: NEIGHBOURS.includes(code)
				? 4
				: EUROPE.includes(code)
					? 3
					: 1;

// It's a filet de perche ranking: the fillets count double, the origin half. Fries only when
// served. Price and origin always count, at the lowest when unknown.
const WEIGHTS = {
	fish: 2,
	fries: 1,
	sides: 1,
	quantity: 1,
	service: 1,
	return: 1,
	price: 1,
	origin: 0.5
};
type Criterion = keyof typeof WEIGHTS;

const criteriaOf = (r: Scores, facts?: VisitFacts): Record<Criterion, number | null> => ({
	fish: r.fish,
	fries: r.fries,
	sides: r.sides,
	quantity: r.quantity,
	service: r.service,
	return: returnScore[r.wouldReturn],
	price: facts ? priceScore(facts.priceChf) : null,
	origin: facts ? originScore(facts.perchOrigin) : null
});

/** Weighted score of one avis, with the visit's price and origin when given. Unrounded. */
export function ratingScore(r: Scores, facts?: VisitFacts) {
	const all = criteriaOf(r, facts);
	let sum = 0;
	let weight = 0;
	for (const [key, w] of Object.entries(WEIGHTS) as [Criterion, number][]) {
		const v = all[key];
		if (v === null) continue;
		sum += v * w;
		weight += w;
	}
	return sum / weight;
}

/** A taster's own score: their notes only, one decimal. */
export const ratingAverage = (r: Scores) => round1(ratingScore(r));

/** A closed visit's result: overall score, each criterion's average, the would return split. */
export function visitResult(ratings: Scores[], facts: VisitFacts) {
	const count = (a: string) => ratings.filter((r) => r.wouldReturn === a).length;
	return {
		score: round1(ratings.reduce((a, r) => a + ratingScore(r, facts), 0) / ratings.length),
		criteria: (Object.keys(WEIGHTS) as Criterion[])
			.map((key) => ({ key, average: average(ratings.map((r) => criteriaOf(r, facts)[key])) }))
			.filter((c) => c.average > 0), // fries only when scored
		wouldReturn: { yes: count('yes'), maybe: count('maybe'), no: count('no') }
	};
}
