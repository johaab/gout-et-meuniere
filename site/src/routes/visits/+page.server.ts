import { desc, ne } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { visitCard } from '#lib/server/visits.js';
import { currentMember } from '#lib/server/member.js';
import type { PageServerLoad } from './$types';
import { visitsCrumb } from '#lib/crumbs.js';

export const load: PageServerLoad = async ({ locals }) => {
	const visits = await db.query.visit.findMany({
		where: ne(visit.status, 'draft'), // drafts are listed on the profile and admin pages
		orderBy: desc(visit.date),
		with: {
			restaurant: { columns: { id: true, name: true } },
			ratings: true,
			attendees: { columns: { memberId: true } },
			guests: { columns: { memberId: true } }
		}
	});
	const me = currentMember(locals).id;
	return {
		crumbs: [visitsCrumb],
		visits: visits.map((v) => ({ ...visitCard(v, me), restaurant: v.restaurant.name }))
	};
};
