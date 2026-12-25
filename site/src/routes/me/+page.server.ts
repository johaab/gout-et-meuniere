import { fail, redirect } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { safeNext } from '#lib/server/redirect.js';
import { rating, visit, member } from '#lib/server/db/schema.js';
import { currentMember, saveNickname } from '#lib/server/member.js';
import type { Actions, PageServerLoad } from './$types';
import { profileCrumb } from '#lib/crumbs.js';
import { ratingAverage } from '#lib/scores.js';

export const load: PageServerLoad = async ({ locals }) => {
	const me = currentMember(locals);
	const [ratings, visits] = await Promise.all([
		db.query.rating.findMany({
			where: eq(rating.memberId, me.id),
			with: { visit: { with: { restaurant: { columns: { name: true } } } } }
		}),
		db.query.visit.findMany({
			where: eq(visit.createdBy, me.id),
			orderBy: desc(visit.date),
			with: { restaurant: { columns: { name: true } } }
		})
	]);
	return {
		crumbs: [profileCrumb],
		nickname: me.nickname,
		email: me.email,
		reminders: me.reminders,
		ratings: ratings
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				status: r.visit.status,
				average: ratingAverage(r)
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
	default: async ({ request, locals, url }) => {
		const me = currentMember(locals);
		const data = await request.formData();
		// The reminders switch posts here too, with its own marker field.
		if (data.has('remindersForm')) {
			const reminders = data.has('reminders');
			await db.update(member).set({ reminders }).where(eq(member.id, me.id));
			return { reminders };
		}
		const nickname = String(data.get('nickname') ?? '');
		const problem = await saveNickname(me.id, nickname);
		if (problem) return fail(400, { nickname, error: problem });

		const next = safeNext(url.searchParams.get('next'), url.origin);
		if (next) redirect(303, next);
		return { saved: true };
	}
};
