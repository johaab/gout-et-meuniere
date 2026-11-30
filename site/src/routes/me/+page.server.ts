import { fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '#lib/server/db/index.js';
import { critic, rating, visit } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';
import { profileCrumb } from '#lib/crumbs.js';

const nicknameSchema = z
	.string()
	.trim()
	.min(2, 'Au moins 2 caractères.')
	.max(30, '30 caractères maximum.')
	.regex(/^[\p{L}\p{N} '._-]+$/u, "Lettres, chiffres, espaces et . _ - ' uniquement.");

// Only same-site paths, to avoid open redirects.
const safeNext = (next: string | null) =>
	next?.startsWith('/') && !next.startsWith('//') ? next : null;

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
	const average = (r: (typeof reviews)[number]) => {
		const scores = [r.fish, r.fries, r.sides, r.quantity, r.value, r.service].filter(
			(n): n is number => n !== null
		);
		return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
	};
	return {
		crumbs: [profileCrumb],
		nickname: me.nickname,
		reviews: reviews
			.map((r) => ({
				visitId: r.visitId,
				restaurant: r.visit.restaurant.name,
				date: r.visit.date,
				status: r.visit.status,
				average: average(r),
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
			where: and(eq(critic.nickname, parsed.data), ne(critic.id, me.id))
		});
		if (taken) return fail(400, { nickname: parsed.data, error: 'Ce surnom est déjà pris.' });

		await db.update(critic).set({ nickname: parsed.data }).where(eq(critic.id, me.id));

		const next = safeNext(url.searchParams.get('next'));
		if (next) redirect(303, next);
		return { saved: true };
	}
};
