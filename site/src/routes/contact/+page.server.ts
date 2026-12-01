import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	crumbs: [{ href: '/contact', label: 'Contact' }]
});
