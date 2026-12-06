import { expect, it } from 'vitest';
import { average, ratingAverage } from './scores.js';

it('averages to one decimal, ignoring missing scores', () => {
	expect(average([4, null, 3])).toBe(3.5);
	expect(average([1, 2, 2])).toBe(1.7);
	expect(average([])).toBe(0);
});

it('counts the fish double and fries only when scored', () => {
	const base = { fish: 4, sides: 3, quantity: 4, value: 2, service: 4 };
	expect(ratingAverage({ ...base, fries: null })).toBe(3.5); // 21 / 6
	expect(ratingAverage({ ...base, fries: 5 })).toBe(3.7); // 26 / 7
	expect(ratingAverage({ fish: 5, fries: null, sides: 3, quantity: 3, value: 3, service: 3 })).toBe(
		3.7
	); // 22 / 6
});
