import { error, redirect } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { member, rating, visit, visitAttendee } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const found = await db.query.member.findFirst({
		where: eq(member.id, Number(params.id)),
		with: {
			ratings: {
				with: {
					visit: { with: { restaurant: { columns: { name: true } } } },
					destiny: { columns: { label: true } }
				}
			}
		}
	});
	if (!found) error(404, 'Membre introuvable');
	const visits = await db.query.visit.findMany({
		where: eq(visit.createdBy, found.id),
		orderBy: desc(visit.date),
		with: { restaurant: { columns: { name: true } } }
	});
	const attending = await db.query.visitAttendee.findFirst({
		where: eq(visitAttendee.memberId, found.id)
	});
	const name = found.nickname ?? 'Sans surnom';
	return {
		crumbs: [
			{ href: '/admin', label: 'Administration' },
			{ href: `/admin/members/${found.id}`, label: name }
		],
		member: {
			id: found.id,
			name,
			email: found.email,
			since: found.createdAt.toISOString().slice(0, 10)
		},
		// Only someone with no ratings and no visits; they come back on their next login if still allowed.
		deletable: found.ratings.length === 0 && visits.length === 0 && !attending,
		ratings: found.ratings
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				fish: r.fish,
				wouldReturn: r.wouldReturn,
				destiny: r.destiny?.label ?? null,
				comment: r.comment
			}))
			.sort((a, b) => b.date.localeCompare(a.date)),
		visits: visits.map((v) => ({
			id: v.id,
			restaurant: v.restaurant.name,
			date: v.date,
			status: v.status
		}))
	};
};

export const actions: Actions = {
	delete: async ({ locals, params }) => {
		if (!locals.isAdmin) error(403, 'Réservé aux admins.');
		const id = Number(params.id);
		const [anyRating, created, attending] = await Promise.all([
			db.query.rating.findFirst({ where: eq(rating.memberId, id) }),
			db.query.visit.findFirst({ where: eq(visit.createdBy, id) }),
			db.query.visitAttendee.findFirst({ where: eq(visitAttendee.memberId, id) })
		]);
		if (anyRating || created || attending) {
			error(409, 'Ce membre a des avis ou des visites, ou figure parmi des présents.');
		}
		await db.delete(member).where(eq(member.id, id));
		redirect(303, '/admin?tab=members');
	}
};
