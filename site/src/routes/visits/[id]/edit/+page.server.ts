import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { fieldErrors, formValues, visitSchema } from '#lib/server/validation.js';
import {
	getVisit,
	listMembers,
	listRestaurants,
	replaceAttendees,
	toFormValues,
	visitErrors
} from '#lib/server/visits.js';
import { canManage } from '#lib/server/rules.js';
import type { Actions, PageServerLoad } from './$types';
import { visitCrumbs } from '#lib/crumbs.js';

// Editable while draft or open, by its creator or an admin.
async function editableVisit(id: string, locals: App.Locals) {
	const v = await getVisit(id);
	if (v.status === 'closed' || !canManage(v, locals)) error(403, 'Modification non autorisée.');
	return v;
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const [v, restaurants] = await Promise.all([editableVisit(params.id, locals), listRestaurants()]);
	const members = await listMembers(v.attendees.map((a) => a.memberId));
	return {
		crumbs: [...visitCrumbs(v), { href: `/visits/${v.id}/edit`, label: 'Modifier' }],
		id: v.id,
		values: {
			...toFormValues(v),
			// preselected after adding a restaurant
			restaurantId: url.searchParams.get('restaurant') ?? String(v.restaurantId)
		},
		restaurants,
		members
	};
};

export const actions: Actions = {
	default: async ({ params, locals, request }) => {
		const v = await editableVisit(params.id, locals);
		const values = formValues(await request.formData(), ['dipSauces', 'sides', 'attendees']);
		const parsed = visitSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });
		const dbErrors = await visitErrors(parsed.data, v.id);
		if (dbErrors) return fail(400, { values, errors: dbErrors });

		const { attendees, ...columns } = parsed.data;
		await db.batch([
			db.update(visit).set(columns).where(eq(visit.id, v.id)),
			...replaceAttendees(v.id, attendees)
		]);
		redirect(303, `/visits/${v.id}`);
	}
};
