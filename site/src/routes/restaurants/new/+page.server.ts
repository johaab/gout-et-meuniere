import { fail, redirect } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { eq } from 'drizzle-orm';
import { restaurant, restaurantSuggestion } from '#lib/server/db/schema.js';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { safeNext } from '#lib/server/redirect.js';
import { checkAddress } from '#lib/server/geocode.js';
import { nameTaken } from '#lib/server/restaurants.js';
import { fieldErrors, formValues, restaurantSchema } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url }) => ({
	// Prefilled when created from a suggestion (admin panel).
	values: {
		name: url.searchParams.get('name') ?? '',
		address: url.searchParams.get('address') ?? '',
		website: url.searchParams.get('website') ?? ''
	},
	crumbs: [restaurantsCrumb, { href: '/restaurants/new', label: 'Nouveau restaurant' }]
});

export const actions: Actions = {
	default: async ({ request, url, locals }) => {
		const values = formValues(await request.formData()) as Record<string, string>;
		const parsed = restaurantSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });

		if (await nameTaken(parsed.data.name))
			return fail(400, { values, errors: { name: 'Ce restaurant existe déjà.' } });

		const { coordinates, error } = await checkAddress(parsed.data.address);
		if (error) return fail(400, { values, errors: { address: error } });

		const fromSuggestion = Number(url.searchParams.get('suggestion'));
		const [created] = await db
			.insert(restaurant)
			.values({ ...parsed.data, ...coordinates })
			.returning({ id: restaurant.id });
		if (fromSuggestion && locals.isAdmin) {
			await db.delete(restaurantSuggestion).where(eq(restaurantSuggestion.id, fromSuggestion));
		}
		// Back to the visit form we came from with the new restaurant selected, else to its page.
		const next = safeNext(url.searchParams.get('next'), url.origin);
		redirect(303, next ? `${next}?restaurant=${created.id}` : `/restaurants/${created.id}`);
	}
};
