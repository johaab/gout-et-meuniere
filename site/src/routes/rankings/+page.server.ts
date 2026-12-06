import { race } from '#lib/server/rankings.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({
	crumbs: [{ href: '/rankings', label: 'Perchomètre' }],
	description: 'Le classement des filets de perche de Lausanne et environs, selon nos visites.',
	race: await race()
});
