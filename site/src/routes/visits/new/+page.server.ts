import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { fieldErrors, formValues, visitSchema } from '#lib/server/validation.js';
import { listMembers, listRestaurants, replaceAttendees, visitErrors } from '#lib/server/visits.js';
import { currentMember } from '#lib/server/member.js';
import type { Actions, PageServerLoad } from './$types';
import { visitsCrumb } from '#lib/crumbs.js';
import { toDayText } from '#lib/labels.js';

export const load: PageServerLoad = async ({ url }) => {
	const [restaurants, members] = await Promise.all([listRestaurants(), listMembers()]);
	return {
		restaurantId: url.searchParams.get('restaurant') ?? '', // preselected after adding one
		crumbs: [visitsCrumb, { href: '/visits/new', label: 'Nouvelle visite' }],
		restaurants,
		members,
		today: toDayText(new Date().toISOString().slice(0, 10))
	};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const values = formValues(await request.formData(), ['dipSauces', 'sides', 'attendees']);
		const parsed = visitSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });
		const dbErrors = await visitErrors(parsed.data);
		if (dbErrors) return fail(400, { values, errors: dbErrors });

		const { attendees, ...columns } = parsed.data;
		const [created] = await db
			.insert(visit)
			.values({ ...columns, createdBy: currentMember(locals).id })
			.returning({ id: visit.id });
		try {
			if (attendees.length) await db.batch(replaceAttendees(created.id, attendees));
		} catch (e) {
			await db.delete(visit).where(eq(visit.id, created.id)); // no half-created visit
			throw e;
		}
		redirect(303, `/visits/${created.id}`);
	}
};
