import { ratingScore, type Scores, type VisitFacts } from './scores.js';

type Destiny = { position: number; label: string };
type Visit = Partial<VisitFacts> & {
	restaurant: { id: number; name: string };
	ratings: (Scores & { destiny?: Destiny | null })[];
};

/** The destiny answer most critics gave, ties going to the better one (higher position). */
export function verdict(answers: (Destiny | null | undefined)[]) {
	const counts = new Map<number, { answer: Destiny; n: number }>();
	for (const a of answers) {
		if (!a) continue;
		const c = counts.get(a.position) ?? { answer: a, n: 0 };
		c.n++;
		counts.set(a.position, c);
	}
	const best = [...counts.values()].sort(
		(x, y) => y.n - x.n || y.answer.position - x.answer.position
	)[0];
	return best?.answer ?? null;
}

const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length;
const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Restaurants ranked from the given visits: each visit averages its avis, each restaurant
 * its visits. `score` picks what is ranked (the overall score, or later a single criterion).
 */
export function rankRestaurants(
	visits: Visit[],
	score: (r: Scores, facts: VisitFacts) => number = ratingScore
) {
	const rated = visits
		.filter((v) => v.ratings.length)
		.map((v) => ({
			...v,
			mean: mean(
				v.ratings.map((r) =>
					score(r, { priceChf: v.priceChf ?? null, perchOrigin: v.perchOrigin ?? null })
				)
			)
		}));
	if (!rated.length) return [];

	const byRestaurant = Map.groupBy(rated, (v) => v.restaurant.id);
	const ranked = [...byRestaurant.values()]
		.map((vs) => ({
			id: vs[0].restaurant.id,
			name: vs[0].restaurant.name,
			score: mean(vs.map((v) => v.mean)),
			visits: vs.length,
			ratings: vs.reduce((a, v) => a + v.ratings.length, 0),
			destiny: verdict(vs.flatMap((v) => v.ratings.map((r) => r.destiny)))
		}))
		.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'fr'));

	// Equal shown scores share a rank (1, 2, 2, 4).
	return ranked.map((r, i, all) => {
		const shown = round1(r.score);
		const first = all.findIndex((o) => round1(o.score) === shown);
		return { ...r, rank: first + 1, score: shown };
	});
}
