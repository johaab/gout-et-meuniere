import { ratingScore, type Scores } from './scores.js';

type Visit = { restaurant: { id: number; name: string }; ratings: Scores[] };

const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length;
const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Restaurants ranked from the given visits: each visit averages its avis, each restaurant
 * its visits. `score` picks what is ranked (the overall score, or later a single criterion).
 */
export function rankRestaurants(visits: Visit[], score: (r: Scores) => number = ratingScore) {
	const rated = visits
		.filter((v) => v.ratings.length)
		.map((v) => ({ ...v, mean: mean(v.ratings.map(score)) }));
	if (!rated.length) return [];

	const byRestaurant = Map.groupBy(rated, (v) => v.restaurant.id);
	const ranked = [...byRestaurant.values()]
		.map((vs) => ({
			id: vs[0].restaurant.id,
			name: vs[0].restaurant.name,
			score: mean(vs.map((v) => v.mean)),
			visits: vs.length,
			ratings: vs.reduce((a, v) => a + v.ratings.length, 0)
		}))
		.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'fr'));

	// Equal shown scores share a rank (1, 2, 2, 4).
	return ranked.map((r, i, all) => {
		const shown = round1(r.score);
		const first = all.findIndex((o) => round1(o.score) === shown);
		return { ...r, rank: first + 1, score: shown };
	});
}
