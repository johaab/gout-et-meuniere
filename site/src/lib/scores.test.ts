import { expect, it } from 'vitest';
import { average, ratingAverage } from './scores.js';

it('averages to one decimal, ignoring missing scores', () => {
	expect(average([4, null, 3])).toBe(3.5);
	expect(average([1, 2, 2])).toBe(1.7);
	expect(average([])).toBe(0);
});

it('includes fries only when scored', () => {
	const base = { fish: 4, sides: 3, quantity: 4, value: 2, service: 4 };
	expect(ratingAverage({ ...base, fries: null })).toBe(3.4);
	expect(ratingAverage({ ...base, fries: 5 })).toBe(3.7);
});
