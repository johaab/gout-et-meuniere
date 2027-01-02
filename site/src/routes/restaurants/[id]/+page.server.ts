import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurant, visit } from '#lib/server/db/schema.js';
import { currentMember } from '#lib/server/member.js';
import { restaurantTodo } from '#lib/server/todo.js';
import { visitCard } from '#lib/server/visits.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const r = await db.query.restaurant.findFirst({
		where: eq(restaurant.id, Number(params.id)),
		with: {
			visits: {
				with: {
					ratings: true,
					attendees: { columns: { memberId: true } },
					guests: { columns: { memberId: true } }
				}
			}
		}
	});
	if (!r) error(404, 'Restaurant introuvable');
	return {
		crumbs: [restaurantsCrumb, { href: `/restaurants/${r.id}`, label: r.name }],
		restaurant: { id: r.id, name: r.name, address: r.address, website: r.website },
		todo: restaurantTodo(r), // the same as the admin's dot
		deletable: locals.isAdmin && r.visits.length === 0, // drafts count too
		visits: r.visits
			.filter((v) => v.status !== 'draft')
			.map((v) => visitCard(v, currentMember(locals).id))
			.sort((a, b) => b.date.localeCompare(a.date))
	};
};

export const actions: Actions = {
	// Admins only, and only a restaurant no visit uses (drafts included).
	delete: async ({ params, locals }) => {
		if (!locals.isAdmin) error(403, 'Réservé aux admins');
		const id = Number(params.id);
		const used = await db.query.visit.findFirst({ where: eq(visit.restaurantId, id) });
		if (used)
			return fail(409, { error: 'Ce restaurant a des visites et ne peut pas être supprimé.' });
		await db.delete(restaurant).where(eq(restaurant.id, id));
		redirect(303, '/restaurants');
	}
};
