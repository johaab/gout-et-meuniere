import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurant } from '#lib/server/db/schema.js';
import { checkAddress } from '#lib/server/geocode.js';
import { nameTaken } from '#lib/server/restaurants.js';
import { fieldErrors, formValues, restaurantSchema } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

async function getRestaurant(id: string) {
	const r = await db.query.restaurant.findFirst({ where: eq(restaurant.id, Number(id)) });
	if (!r) error(404, 'Restaurant introuvable');
	return r;
}

export const load: PageServerLoad = async ({ params }) => {
	const r = await getRestaurant(params.id);
	return {
		crumbs: [
			restaurantsCrumb,
			{ href: `/restaurants/${r.id}`, label: r.name },
			{ href: `/restaurants/${r.id}/edit`, label: 'Modifier' }
		],
		values: { name: r.name, address: r.address, website: r.website }
	};
};

export const actions: Actions = {
	default: async ({ params, request }) => {
		const r = await getRestaurant(params.id);
		const values = formValues(await request.formData()) as Record<string, string>;
		const parsed = restaurantSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });
		if (await nameTaken(parsed.data.name, r.id)) {
			return fail(400, { values, errors: { name: 'Ce restaurant existe déjà.' } });
		}

		// Checked again only when the address changed or has no coordinates yet.
		const { address } = parsed.data;
		let coordinates = r.lat === null || r.lng === null ? null : { lat: r.lat, lng: r.lng };
		if (address !== r.address || !coordinates) {
			const checked = await checkAddress(address);
			if (checked.error) return fail(400, { values, errors: { address: checked.error } });
			coordinates = checked.coordinates;
		}
		await db
			.update(restaurant)
			.set({
				...parsed.data,
				lat: coordinates?.lat ?? null,
				lng: coordinates?.lng ?? null,
				unplaced: false
			})
			.where(eq(restaurant.id, r.id));
		redirect(303, `/restaurants/${r.id}`);
	}
};
