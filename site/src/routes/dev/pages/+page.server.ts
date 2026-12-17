import { error } from '@sveltejs/kit';
import { dev } from '$app/env';
import { db } from '#lib/server/db/index.js';
import { devRoles } from '#lib/dev.js';
import { findOrCreateGuest, renewInvite } from '#lib/server/guests.js';
import type { PageServerLoad } from './$types';

// Dev-only gallery of every page, to check the UI without clicking around.
export const load: PageServerLoad = async ({ url, cookies }) => {
	if (!dev) error(404, 'Not found');
	// ?role=… switches the role the whole site (and these frames) is seen with.
	const picked = devRoles.find((r) => r === url.searchParams.get('role'));
	if (picked) cookies.set('dev_role', picked, { path: '/', httpOnly: true, sameSite: 'lax' });
	const role = picked ?? devRoles.find((r) => r === cookies.get('dev_role')) ?? 'admin';
	const [visits, restaurant, member, rating, suggestion] = await Promise.all([
		db.query.visit.findMany({ columns: { id: true, status: true } }),
		db.query.restaurant.findFirst({ columns: { id: true } }),
		db.query.member.findFirst({ columns: { id: true } }),
		db.query.rating.findFirst({ columns: { id: true } }),
		db.query.restaurantSuggestion.findFirst({ columns: { id: true } })
	]);
	const byStatus = (s: string) => visits.find((v) => v.status === s)?.id;
	const visitPath = (s: string, suffix = '') =>
		byStatus(s) ? `/visits/${byStatus(s)}${suffix}` : undefined;
	// Links are stored hashed: a test guest gets a fresh one to the open visit on each load.
	const openVisit = byStatus('open');
	const guest = openVisit ? await findOrCreateGuest('Invité test') : undefined;
	const invitePath =
		openVisit && guest?.id ? `/invite/${await renewInvite(openVisit, guest.id)}` : undefined;
	const pages: { title: string; path: string | undefined }[] = [
		{ title: 'Accueil', path: '/' },
		{ title: 'Composants', path: '/dev/components' },
		{ title: 'Le Perchomètre', path: '/rankings' },
		{ title: 'Contact', path: '/contact' },
		{ title: 'Visites', path: '/visits' },
		{ title: 'Nouvelle visite', path: '/visits/new' },
		{ title: 'Visite ouverte', path: visitPath('open') },
		{ title: 'Visite fermée', path: visitPath('closed') },
		{ title: 'Brouillon', path: visitPath('draft') },
		{ title: 'Modifier la visite', path: visitPath('open', '/edit') },
		{ title: 'Mon avis', path: visitPath('open', '/rating') },
		{ title: 'Avis d’un invité (lien personnel)', path: invitePath },
		{ title: 'Restaurants', path: '/restaurants' },
		{ title: 'Restaurant', path: restaurant && `/restaurants/${restaurant.id}` },
		{ title: 'Suggérer un restaurant', path: '/restaurants/suggest' },
		{ title: 'Nouveau restaurant', path: '/restaurants/new' },
		{ title: 'Modifier le restaurant', path: restaurant && `/restaurants/${restaurant.id}/edit` },
		{ title: 'Mon profil', path: '/me' },
		{ title: 'Administration, membres', path: '/admin?tab=members' },
		{ title: 'Administration, restaurants', path: '/admin?tab=restaurants' },
		{ title: 'Administration, visites', path: '/admin?tab=visits' },
		{ title: 'Administration, avis', path: '/admin?tab=ratings' },
		{ title: 'Administration, suggestions', path: '/admin?tab=suggestions' },
		{ title: 'Suggestion (admin)', path: suggestion && `/admin/suggestions/${suggestion.id}` },
		{ title: 'Membre', path: member && `/admin/members/${member.id}` },
		{ title: 'Modifier le membre', path: member && `/admin/members/${member.id}/edit` },
		{ title: 'Avis (admin)', path: rating && `/admin/ratings/${rating.id}` },
		{ title: 'Page introuvable', path: '/nope' }
	];
	return {
		role,
		pages: pages.filter((p): p is { title: string; path: string } => Boolean(p.path))
	};
};
