import { race } from '#lib/server/rankings.js';
import { dressRacers } from '#lib/fish.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	crumbs: [{ href: '/rankings', label: 'Perchomètre' }],
	description: 'Le classement des filets de perche de Lausanne et environs, selon nos visites.',
	race: dressRacers(await race()) // new fish for the others on every visit
});
