import { error, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { adminCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurantSuggestion } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';

// Admins only (guarded for /admin in the hook).
export const load: PageServerLoad = async ({ params }) => {
	const s = await db.query.restaurantSuggestion.findFirst({
		where: eq(restaurantSuggestion.id, Number(params.id))
	});
	if (!s) error(404, 'Suggestion introuvable');
	return {
		crumbs: [
			adminCrumb('suggestions'),
			{ href: `/admin/suggestions/${s.id}`, label: 'Nouvelle suggestion' }
		],
		suggestion: {
			id: s.id,
			name: s.name,
			address: s.address,
			website: s.website,
			message: s.message,
			date: s.createdAt.toISOString().slice(0, 10)
		},
		// The new restaurant form, prefilled: the admin corrects, then saves.
		createUrl: `/restaurants/new?${new URLSearchParams({
			name: s.name,
			address: s.address,
			website: s.website ?? '',
			suggestion: String(s.id)
		})}`
	};
};

export const actions: Actions = {
	dismiss: async ({ params }) => {
		await db.delete(restaurantSuggestion).where(eq(restaurantSuggestion.id, Number(params.id)));
		redirect(303, '/admin?tab=suggestions');
	}
};
