import { fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { safeNext } from '#lib/server/redirect.js';
import { nicknameSchema } from '#lib/server/validation.js';
import { critic, rating, visit } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';
import { profileCrumb } from '#lib/crumbs.js';
import { reviewAverage } from '#lib/scores.js';

export const load: PageServerLoad = async ({ locals }) => {
	const me = locals.critic!;
	const [reviews, visits] = await Promise.all([
		db.query.rating.findMany({
			where: eq(rating.criticId, me.id),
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
		reviews: reviews
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				status: r.visit.status,
				average: reviewAverage(r),
				wouldReturn: r.wouldReturn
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
		const me = locals.critic!;
		const raw = (await request.formData()).get('nickname');
		const parsed = nicknameSchema.safeParse(raw ?? '');
		if (!parsed.success) {
			return fail(400, { nickname: String(raw ?? ''), error: parsed.error.issues[0].message });
		}

		const taken = await db.query.critic.findFirst({
			where: and(sql`lower(${critic.nickname}) = lower(${parsed.data})`, ne(critic.id, me.id))
		});
		if (taken) return fail(400, { nickname: parsed.data, error: 'Ce surnom est déjà pris.' });

		await db.update(critic).set({ nickname: parsed.data }).where(eq(critic.id, me.id));

		const next = safeNext(url.searchParams.get('next'));
		if (next) redirect(303, next);
		return { saved: true };
	}
};
