import { fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { safeNext } from '#lib/server/redirect.js';
import { nicknameSchema } from '#lib/server/validation.js';
import { member, rating, visit } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';
import { profileCrumb } from '#lib/crumbs.js';
import { ratingAverage } from '#lib/scores.js';

export const load: PageServerLoad = async ({ locals }) => {
	const me = locals.member!;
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
		ratings: ratings
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				status: r.visit.status,
				average: ratingAverage(r),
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
		const me = locals.member!;
		const raw = (await request.formData()).get('nickname');
		const parsed = nicknameSchema.safeParse(raw ?? '');
		if (!parsed.success) {
			return fail(400, { nickname: String(raw ?? ''), error: parsed.error.issues[0].message });
		}

		const taken = await db.query.member.findFirst({
			where: and(sql`lower(${member.nickname}) = lower(${parsed.data})`, ne(member.id, me.id))
		});
		if (taken) return fail(400, { nickname: parsed.data, error: 'Ce surnom est déjà pris.' });

		await db.update(member).set({ nickname: parsed.data }).where(eq(member.id, me.id));

		const next = safeNext(url.searchParams.get('next'), url.origin);
		if (next) redirect(303, next);
		return { saved: true };
	}
};
