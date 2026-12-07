// The racers' drawings (public domain plates from the New York Public Library), all facing
// right. `ratio` is width / height, `eyeX` and `eyeY` the eye's centre from the
// left and from the top, 0 to 1.
export const fishes = [
	{ name: 'perch', ratio: 2.667, eyeX: 0.891, eyeY: 0.55 }, // European perch, Perca fluviatilis
	{ name: 'anchovy', ratio: 3.961, eyeX: 0.928, eyeY: 0.444 }, // European anchovy, Engraulis encrasicolus
	{ name: 'cusk', ratio: 3.328, eyeX: 0.895, eyeY: 0.43 }, // Cusk, Brosme brosme
	{ name: 'rainbow-wrasse', ratio: 2.658, eyeX: 0.906, eyeY: 0.473 }, // Mediterranean rainbow wrasse, Coris julis
	{ name: 'saithe', ratio: 3.155, eyeX: 0.907, eyeY: 0.518 }, // Saithe, Pollachius virens
	{ name: 'chub', ratio: 2.351, eyeX: 0.916, eyeY: 0.432 }, // European chub, Squalius cephalus
	{ name: 'whiting', ratio: 2.981, eyeX: 0.9, eyeY: 0.47 }, // Whiting, Merlangius merlangus
	{ name: 'gudgeon', ratio: 2.664, eyeX: 0.901, eyeY: 0.469 }, // Gudgeon, Gobio gobio
	{ name: 'saury', ratio: 7.301, eyeX: 0.836, eyeY: 0.336 }, // Atlantic saury, Scomberesox saurus
	{ name: 'dace', ratio: 2.422, eyeX: 0.923, eyeY: 0.423 }, // Common dace, Leuciscus leuciscus
	{ name: 'tench', ratio: 2.046, eyeX: 0.912, eyeY: 0.428 } // Tench, Tinca tinca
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
