import { error } from '@sveltejs/kit';
import { dev } from '$app/env';
import { db } from '#lib/server/db/index.js';
import type { PageServerLoad } from './$types';

// Dev-only gallery of every page, to review the UI without clicking around.
export const load: PageServerLoad = async () => {
	if (!dev) error(404, 'Not found');
	const [visits, restaurant, critic, review] = await Promise.all([
		db.query.visit.findMany({ columns: { id: true, status: true } }),
		db.query.restaurant.findFirst({ columns: { id: true } }),
		db.query.critic.findFirst({ columns: { id: true } }),
		db.query.rating.findFirst({ columns: { id: true } })
	]);
	const byStatus = (s: string) => visits.find((v) => v.status === s)?.id;
	const visitPath = (s: string, suffix = '') =>
		byStatus(s) ? `/visits/${byStatus(s)}${suffix}` : undefined;
	const pages: { title: string; path: string | undefined }[] = [
		{ title: 'Accueil', path: '/' },
		{ title: 'Visites', path: '/visits' },
		{ title: 'Nouvelle visite', path: '/visits/new' },
		{ title: 'Visite ouverte', path: visitPath('open') },
		{ title: 'Visite fermée', path: visitPath('closed') },
		{ title: 'Brouillon', path: visitPath('draft') },
		{ title: 'Modifier la visite', path: visitPath('open', '/edit') },
		{ title: 'Ma critique', path: visitPath('open', '/review') },
		{ title: 'Restaurants', path: '/restaurants' },
		{ title: 'Restaurant', path: restaurant && `/restaurants/${restaurant.id}` },
		{ title: 'Nouveau restaurant', path: '/restaurants/new' },
		{ title: 'Modifier le restaurant', path: restaurant && `/restaurants/${restaurant.id}/edit` },
		{ title: 'Mon profil', path: '/me' },
		{ title: 'Administration, membres', path: '/admin?tab=members' },
		{ title: 'Administration, restaurants', path: '/admin?tab=restaurants' },
		{ title: 'Administration, visites', path: '/admin?tab=visits' },
		{ title: 'Administration, critiques', path: '/admin?tab=reviews' },
		{ title: 'Membre', path: critic && `/admin/critics/${critic.id}` },
		{ title: 'Modifier le membre', path: critic && `/admin/critics/${critic.id}/edit` },
		{ title: 'Critique (admin)', path: review && `/admin/reviews/${review.id}` },
		{ title: 'Page introuvable', path: '/nope' }
	];
	return { pages: pages.filter((p): p is { title: string; path: string } => Boolean(p.path)) };
};
