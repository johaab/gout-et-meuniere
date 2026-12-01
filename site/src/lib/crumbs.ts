// Breadcrumbs: each page's load returns `crumbs`, shown in the header after the brand.
export type Crumb = { href: string; label: string };

export const visitsCrumb: Crumb = { href: '/visits', label: 'Visites' };
export const profileCrumb: Crumb = { href: '/me', label: 'Mon profil' };
export const restaurantsCrumb: Crumb = { href: '/restaurants', label: 'Restaurants' };
export const adminCrumb = (tab = 'members'): Crumb => ({
	href: `/admin?tab=${tab}`,
	label: 'Administration'
});

/** Drafts belong to the profile, other visits to the visits list. */
export const visitCrumbs = (v: { id: number; status: string; restaurant: { name: string } }) => [
	v.status === 'draft' ? profileCrumb : visitsCrumb,
	{ href: `/visits/${v.id}`, label: v.restaurant.name }
];
