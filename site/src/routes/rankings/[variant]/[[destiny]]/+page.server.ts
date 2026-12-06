import { error } from '@sveltejs/kit';
import { asc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { destinyAnswer } from '#lib/server/db/schema.js';
import { race } from '#lib/server/rankings.js';
import { dressRacers } from '#lib/fish.js';
import { raceModes } from '#lib/components/Race.svelte';
import type { PageServerLoad } from './$types';

// Drafts of the race, side by side while we pick one: /rankings/1, /rankings/2…
// /rankings/4/1 to /rankings/4/6 preview one destiny effect on every fish.
export const load: PageServerLoad = async ({ params }) => {
	const mode = raceModes[Number(params.variant) - 1];
	if (!mode) error(404, 'Version introuvable');
	let racers = dressRacers(await race()); // new fish for the others on every visit
	const crumbs = [
		{ href: '/rankings', label: 'Perchomètre' },
		{ href: `/rankings/${params.variant}`, label: `Version ${params.variant}` }
	];

	if (params.destiny) {
		const answers = await db.query.destinyAnswer.findMany({ orderBy: asc(destinyAnswer.position) });
		const forced = mode === 'destiny' && answers.find((a) => a.position === Number(params.destiny));
		if (!forced) error(404, 'Destinée introuvable');
		const destiny = { position: forced.position, label: forced.label };
		racers = racers.map((r) => ({ ...r, destiny }));
		crumbs.push({
			href: `/rankings/${params.variant}/${params.destiny}`,
			label: `Destinée ${params.destiny}`
		});
	}
	return { crumbs, mode, race: racers };
};
