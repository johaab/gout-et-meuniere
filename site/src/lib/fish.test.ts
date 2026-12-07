import { expect, it } from 'vitest';
import { dressRacers, fishes } from './fish.js';

it('gives the perch to the leaders and different fish to the others', () => {
	const racers = [1, 1, 3, 4, 5].map((rank) => ({ rank }));
	const dressed = dressRacers(racers);
	expect(dressed[0].fish.name).toBe('perch');
	expect(dressed[1].fish.name).toBe('perch');
	const rest = dressed.slice(2).map((r) => r.fish.name);
	expect(new Set(rest).size).toBe(3);
	expect(rest).not.toContain('perch');
});

it('reuses fish when there are more racers than drawings', () => {
	const racers = Array.from({ length: 15 }, (_, i) => ({ rank: i + 1 }));
	const dressed = dressRacers(racers);
	expect(dressed.filter((r) => r.fish.name === 'perch')).toHaveLength(1);
	expect(new Set(dressed.map((r) => r.fish.name)).size).toBe(fishes.length);
});
