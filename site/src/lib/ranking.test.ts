import { expect, it } from 'vitest';
import { PRIOR_VISITS, rankRestaurants } from './ranking.js';

const avis = (all: number) => ({
	fish: all,
	fries: null,
	sides: all,
	quantity: all,
	value: all,
	service: all
});
const visit = (id: number, ...scores: number[]) => ({
	restaurant: { id, name: `R${id}` },
	ratings: scores.map(avis)
});

it('averages visits first, so a big table does not outweigh a small one', () => {
	const [r] = rankRestaurants([visit(1, 5, 5, 5, 5, 5, 5), visit(1, 3)]);
	expect(r.raw).toBe(4); // (5 + 3) / 2, not (6 × 5 + 3) / 7
	expect(r.ratings).toBe(7);
});

it('pulls restaurants with few visits toward the group mean', () => {
	const ranked = rankRestaurants([
		visit(1, 5), // one great Friday
		visit(2, 4.5),
		visit(2, 4.5),
		visit(2, 4.5),
		visit(2, 4.5),
		visit(2, 4.5),
		visit(3, 2.5),
		visit(3, 2.5),
		visit(3, 2.5)
	]);
	expect(PRIOR_VISITS).toBe(2);
	expect(ranked.map((r) => r.id)).toEqual([2, 1, 3]);
	expect(ranked[1].raw).toBe(5);
	expect(ranked[1].score).toBeLessThan(ranked[1].raw);
});

it('shares ranks on equal scores and ignores visits without avis', () => {
	const ranked = rankRestaurants([visit(1, 4), visit(2, 4), visit(3, 2), visit(4)]);
	expect(ranked.map((r) => r.rank)).toEqual([1, 1, 3]);
	expect(rankRestaurants([visit(4)])).toEqual([]);
});

it('ranks on any score, ready for a criterion filter', () => {
	const ranked = rankRestaurants([visit(1, 2), visit(2, 4)], () => 3);
	expect(ranked.every((r) => r.score === 3)).toBe(true);
});
