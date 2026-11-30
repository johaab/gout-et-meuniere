import { and, desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	// Drafts I can manage: mine, or all of them for admins.
	const drafts = await db.query.visit.findMany({
		where: locals.isAdmin
			? eq(visit.status, 'draft')
			: and(eq(visit.status, 'draft'), eq(visit.createdBy, locals.critic!.id)),
		orderBy: desc(visit.date),
		with: { restaurant: { columns: { name: true } } }
	});
	return { drafts: drafts.map((d) => ({ id: d.id, date: d.date, restaurant: d.restaurant.name })) };
};
