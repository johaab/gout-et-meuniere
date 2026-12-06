import { ratingScore, type Scores } from './scores.js';

/**
 * Bayesian average: every restaurant starts with this many imaginary visits at the
 * group mean, so one lucky Friday can't top places tried many times.
 */
export const PRIOR_VISITS = 2;

type Visit = { restaurant: { id: number; name: string }; ratings: Scores[] };

const mean = (ns: number[]) => ns.reduce((a, b) => a + b, 0) / ns.length;
const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Restaurants ranked from the given visits: each visit averages its avis, each restaurant
 * its visits, pulled toward the group mean while it has few. `score` picks what is ranked
 * (the overall score, or later a single criterion).
 */
export function rankRestaurants(visits: Visit[], score: (r: Scores) => number = ratingScore) {
	const rated = visits
		.filter((v) => v.ratings.length)
		.map((v) => ({ ...v, mean: mean(v.ratings.map(score)) }));
	if (!rated.length) return [];
	const groupMean = mean(rated.map((v) => v.mean));

	const byRestaurant = Map.groupBy(rated, (v) => v.restaurant.id);
	const ranked = [...byRestaurant.values()]
		.map((vs) => {
			const sum = vs.reduce((a, v) => a + v.mean, 0);
			return {
				id: vs[0].restaurant.id,
				name: vs[0].restaurant.name,
				score: (PRIOR_VISITS * groupMean + sum) / (PRIOR_VISITS + vs.length),
				raw: sum / vs.length,
				visits: vs.length,
				ratings: vs.reduce((a, v) => a + v.ratings.length, 0)
			};
		})
		.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'fr'));

	// Equal shown scores share a rank (1, 2, 2, 4).
	return ranked.map((r, i, all) => {
		const shown = round1(r.score);
		const first = all.findIndex((o) => round1(o.score) === shown);
		return { ...r, rank: first + 1, score: shown, raw: round1(r.raw) };
	});
}
