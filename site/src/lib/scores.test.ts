import { expect, it } from 'vitest';
import { average, originScore, priceScore, ratingAverage, ratingScore } from './scores.js';

it('averages to one decimal, ignoring missing scores', () => {
	expect(average([4, null, 3])).toBe(3.5);
	expect(average([1, 2, 2])).toBe(1.7);
	expect(average([])).toBe(0);
});

const base = { fish: 4, sides: 3, quantity: 4, service: 4 };

it('counts the fish double and fries only when scored', () => {
	expect(ratingAverage({ ...base, fries: null })).toBe(3.8); // 19 / 5
	expect(ratingAverage({ ...base, fries: 5 })).toBe(4); // 24 / 6
});

it('scores the price in bands', () => {
	expect([18, 22, 23, 27, 28, 32, 33, 39, 40, 48].map(priceScore)).toEqual([
		5, 5, 4, 4, 3, 3, 2, 2, 1, 1
	]);
	expect(priceScore(null)).toBeNull();
});

it('scores the origin by distance', () => {
	expect(['CH', 'FR', 'PL', 'KZ'].map(originScore)).toEqual([5, 4, 3, 1]);
	expect(originScore(null)).toBeNull();
});

it('adds the price, and the origin at half weight, when known', () => {
	const r = { ...base, fries: null };
	expect(ratingScore(r, { priceChf: 22, perchOrigin: 'CH' })).toBeCloseTo(26.5 / 6.5); // +5, +2.5
	expect(ratingScore(r, { priceChf: 48, perchOrigin: null })).toBeCloseTo(20 / 6); // +1
	expect(ratingScore(r, { priceChf: null, perchOrigin: null })).toBe(ratingScore(r));
});
