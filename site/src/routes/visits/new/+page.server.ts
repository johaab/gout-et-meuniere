import { fail, redirect } from '@sveltejs/kit';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { fieldErrors, formValues, visitSchema } from '#lib/server/validation.js';
import { listRestaurants, visitErrors } from '#lib/server/visits.js';
import type { Actions, PageServerLoad } from './$types';
import { visitsCrumb } from '#lib/crumbs.js';

export const load: PageServerLoad = async ({ url }) => ({
	restaurantId: url.searchParams.get('restaurant') ?? '', // preselected after adding one
	crumbs: [visitsCrumb, { href: '/visits/new', label: 'Nouvelle visite' }],
	restaurants: await listRestaurants(),
	today: new Date().toISOString().slice(0, 10)
});

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const values = formValues(await request.formData(), ['sauces']);
		const parsed = visitSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });
		const dbErrors = await visitErrors(parsed.data);
		if (dbErrors) return fail(400, { values, errors: dbErrors });

		const [created] = await db
			.insert(visit)
			.values({ ...parsed.data, createdBy: locals.critic!.id })
			.returning({ id: visit.id });
		redirect(303, `/visits/${created.id}`);
	}
};
