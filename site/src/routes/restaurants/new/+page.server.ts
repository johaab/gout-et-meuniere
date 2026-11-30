import { fail, redirect } from '@sveltejs/kit';
import { sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { restaurant } from '#lib/server/db/schema.js';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { safeNext } from '#lib/server/redirect.js';
import { fieldErrors, formValues, restaurantSchema } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	crumbs: [restaurantsCrumb, { href: '/restaurants/new', label: 'Nouveau restaurant' }]
});

export const actions: Actions = {
	default: async ({ request, url }) => {
		const values = formValues(await request.formData()) as Record<string, string>;
		const parsed = restaurantSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });

		const twin = await db.query.restaurant.findFirst({
			where: sql`lower(${restaurant.name}) = lower(${parsed.data.name})`
		});
		if (twin) return fail(400, { values, errors: { name: 'Ce restaurant existe déjà.' } });

		const [created] = await db
			.insert(restaurant)
			.values(parsed.data)
			.returning({ id: restaurant.id });
		// Back to the visit form we came from with the new restaurant selected, else to its page.
		const next = safeNext(url.searchParams.get('next'));
		redirect(303, next ? `${next}?restaurant=${created.id}` : `/restaurants/${created.id}`);
	}
};
