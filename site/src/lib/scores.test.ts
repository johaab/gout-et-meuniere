import { expect, it } from 'vitest';
import { average, originScore, priceScore, ratingAverage, ratingScore } from './scores.js';

it('averages to one decimal, ignoring missing scores', () => {
	expect(average([4, null, 3])).toBe(3.5);
	expect(average([1, 2, 2])).toBe(1.7);
	expect(average([])).toBe(0);
});

const base = { fish: 4, sides: 3, quantity: 4, service: 4, wouldReturn: 'maybe' as const };

it('counts the fish double, fries only when scored, and Y retourner', () => {
	expect(ratingAverage({ ...base, fries: null })).toBe(3.7); // 22 / 6
	expect(ratingAverage({ ...base, fries: 5 })).toBe(3.9); // 27 / 7
	expect(ratingAverage({ ...base, fries: null, wouldReturn: 'yes' })).toBe(4); // 24 / 6
});

it('scores the price in bands', () => {
	expect([18, 22, 23, 27, 28, 32, 33, 39, 40, 48].map(priceScore)).toEqual([
		5, 5, 4, 4, 3, 3, 2, 2, 1, 1
	]);
	expect(priceScore(null)).toBe(1);
});

it('scores the origin by distance', () => {
	expect(['CH', 'FR', 'PL', 'KZ'].map(originScore)).toEqual([5, 4, 3, 1]);
	expect(originScore(null)).toBe(1);
});

it('adds the price, and the origin at half weight, the lowest when unknown', () => {
	const r = { ...base, fries: null };
	expect(ratingScore(r, { priceChf: 22, perchOrigin: 'CH' })).toBeCloseTo(29.5 / 7.5); // +5, +2.5
	expect(ratingScore(r, { priceChf: null, perchOrigin: null })).toBeCloseTo(23.5 / 7.5); // +1, +0.5
});
