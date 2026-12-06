// The racers' drawings (public domain plates from the New York Public Library), all facing
// right. `ratio` is width / height, `eyeY` the eye's height from the top, 0 to 1.
export const fishes = [
	{ name: 'perch', ratio: 2.667, eyeY: 0.53 },
	{ name: 'fish-1', ratio: 3.961, eyeY: 0.441 },
	{ name: 'fish-2', ratio: 3.45, eyeY: 0.394 },
	{ name: 'fish-3', ratio: 2.658, eyeY: 0.5 },
	{ name: 'fish-4', ratio: 2.941, eyeY: 0.438 },
	{ name: 'fish-5', ratio: 2.351, eyeY: 0.41 },
	{ name: 'fish-6', ratio: 2.981, eyeY: 0.472 },
	{ name: 'fish-7', ratio: 2.664, eyeY: 0.472 },
	{ name: 'fish-8', ratio: 7.181, eyeY: 0.252 },
	{ name: 'fish-9', ratio: 2.422, eyeY: 0.419 },
	{ name: 'fish-10', ratio: 2.059, eyeY: 0.4 }
];
export type Fish = (typeof fishes)[number];

/** The perch for the leaders, the other fish shuffled among the rest (reused if they run out). */
export function dressRacers<T extends { rank: number }>(racers: T[], random = Math.random) {
	const others = fishes.slice(1);
	for (let i = others.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[others[i], others[j]] = [others[j], others[i]];
	}
	let next = 0;
	return racers.map((r) => ({
		...r,
		fish: r.rank === 1 ? fishes[0] : others[next++ % others.length]
	}));
}
