// The racers' drawings (public domain plates from the New York Public Library), all facing
// right. `ratio` is width / height, `eyeY` the eye's height from the top, 0 to 1.
export const fishes = [
	{ name: 'perch', ratio: 2.667, eyeY: 0.53 }, // European perch, Perca fluviatilis
	{ name: 'anchovy', ratio: 3.961, eyeY: 0.441 }, // European anchovy, Engraulis encrasicolus
	{ name: 'cusk', ratio: 3.328, eyeY: 0.437 }, // Cusk, Brosme brosme
	{ name: 'rainbow-wrasse', ratio: 2.658, eyeY: 0.5 }, // Mediterranean rainbow wrasse, Coris julis
	{ name: 'saithe', ratio: 3.155, eyeY: 0.504 }, // Saithe, Pollachius virens
	{ name: 'chub', ratio: 2.351, eyeY: 0.41 }, // European chub, Squalius cephalus
	{ name: 'whiting', ratio: 2.981, eyeY: 0.472 }, // Whiting, Merlangius merlangus
	{ name: 'gudgeon', ratio: 2.664, eyeY: 0.472 }, // Gudgeon, Gobio gobio
	{ name: 'saury', ratio: 7.301, eyeY: 0.337 }, // Atlantic saury, Scomberesox saurus
	{ name: 'dace', ratio: 2.422, eyeY: 0.419 }, // Common dace, Leuciscus leuciscus
	{ name: 'tench', ratio: 2.046, eyeY: 0.435 } // Tench, Tinca tinca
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
