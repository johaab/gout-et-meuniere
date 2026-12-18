import { error, fail, redirect } from '@sveltejs/kit';
import { promoteGuest } from '#lib/server/guests.js';
import { accessTodo } from '#lib/server/todo.js';
import { isAdmin } from '#lib/server/member.js';
import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { member, rating, visit, visitAttendee } from '#lib/server/db/schema.js';
import { displayName } from '#lib/labels.js';
import { adminCrumb } from '#lib/crumbs.js';
import { ratingAverage } from '#lib/scores.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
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
	const name = displayName(found.nickname, found.kind);
	return {
		crumbs: [adminCrumb(), { href: `/admin/members/${found.id}`, label: name }],
		member: {
			id: found.id,
			name,
			email: found.email ?? 'Invité, sans email',
			guest: found.kind === 'guest',
			nickname: displayName(found.nickname),
			since: found.createdAt.toISOString().slice(0, 10),
			access: accessTodo(found), // MEMBER_EMAILS to update
			deactivated: found.deactivatedAt !== null,
			// Admins can't be deactivated: they'd lock admins out.
			deactivatable: found.kind === 'member' && !(found.email && isAdmin(found.email))
		},
		// Only someone with no ratings and no visits; they come back on their next login if still allowed.
		deletable: found.ratings.length === 0 && visits.length === 0 && !attending,
		ratings: found.ratings
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				average: ratingAverage(r),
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
	promote: async ({ params, request }) => {
		const email = String((await request.formData()).get('email') ?? '');
		const result = await promoteGuest(Number(params.id), email);
		if ('error' in result) return fail(400, { email, error: result.error });
		return { promoted: true, notAllowedYet: result.notAllowedYet };
	},
	deactivate: ({ params }) => setDeactivated(Number(params.id), new Date()),
	reactivate: ({ params }) => setDeactivated(Number(params.id), null),
	delete: async ({ params }) => {
		const id = Number(params.id);
		const [anyRating, created, attending] = await Promise.all([
			db.query.rating.findFirst({ where: eq(rating.memberId, id) }),
			db.query.visit.findFirst({ where: eq(visit.createdBy, id) }),
			db.query.visitAttendee.findFirst({ where: eq(visitAttendee.memberId, id) })
		]);
		if (anyRating || created || attending) {
			error(409, 'Ce membre a des avis ou des visites, ou participe à une visite.');
		}
		await db.delete(member).where(eq(member.id, id));
		redirect(303, '/admin?tab=members');
	}
};

async function setDeactivated(id: number, at: Date | null) {
	const found = await db.query.member.findFirst({ where: eq(member.id, id) });
	if (!found || found.kind !== 'member') error(404, 'Membre introuvable');
	if (at && found.email && isAdmin(found.email)) error(403, 'Un admin ne peut pas être désactivé.');
	await db.update(member).set({ deactivatedAt: at }).where(eq(member.id, id));
}
