import { expect, it } from 'vitest';
import { rankRestaurants, verdict } from './ranking.js';

const avis = (all: number) => ({
	fish: all,
	fries: null,
	sides: all,
	quantity: all,
	service: all,
	wouldReturn: 'maybe' as const
});
const visit = (id: number, ...scores: number[]) => ({
	restaurant: { id, name: `R${id}` },
	ratings: scores.map(avis)
});

it('averages visits first, so a big table does not outweigh a small one', () => {
	const fish = (r: { fish: number }) => r.fish; // price and origin aside
	const [r] = rankRestaurants([visit(1, 5, 5, 5, 5, 5, 5), visit(1, 3)], fish);
	expect(r.score).toBe(4); // (5 + 3) / 2, not (6 × 5 + 3) / 7
	expect(r.ratings).toBe(7);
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

it('takes the most given destiny answer, ties going to the better one', () => {
	const a = (position: number) => ({ position, label: `A${position}` });
	expect(verdict([a(2), a(6), a(2), null])?.position).toBe(2);
	expect(verdict([a(1), a(5)])?.position).toBe(5);
	expect(verdict([null, undefined])).toBeNull();
});
