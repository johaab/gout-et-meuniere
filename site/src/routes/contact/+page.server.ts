import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	crumbs: [{ href: '/contact', label: 'Contact' }],
	description: 'Écrire à Goût&Meunière, projet amateur et indépendant, sans sponsor.'
});
