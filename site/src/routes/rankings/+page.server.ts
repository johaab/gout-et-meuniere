import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	crumbs: [{ href: '/rankings', label: 'Le Perchomètre' }],
	description: 'Le classement des filets de perche de Lausanne et environs, selon nos visites.'
});
