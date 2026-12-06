import { error } from '@sveltejs/kit';
import { race } from '#lib/server/rankings.js';
import { raceModes } from '#lib/components/Race.svelte';
import type { PageServerLoad } from './$types';

// Drafts of the race, side by side while we pick one: /rankings/1, /rankings/2…
export const load: PageServerLoad = async ({ params }) => {
	const mode = raceModes[Number(params.variant) - 1];
	if (!mode) error(404, 'Version introuvable');
	return {
		crumbs: [
			{ href: '/rankings', label: 'Perchomètre' },
			{ href: `/rankings/${params.variant}`, label: `Version ${params.variant}` }
		],
		mode,
		race: await race()
	};
};
