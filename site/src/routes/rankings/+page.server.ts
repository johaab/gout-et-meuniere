import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	crumbs: [{ href: '/rankings', label: 'Le Perchomètre' }]
});
