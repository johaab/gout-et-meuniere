import { fail, redirect } from '@sveltejs/kit';
import { and, desc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '#lib/server/db/index.js';
import { critic, visit } from '#lib/server/db/schema.js';
import type { Actions, PageServerLoad } from './$types';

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
	// Drafts I can manage: mine, or all of them for admins.
	const drafts = await db.query.visit.findMany({
		where: locals.isAdmin
			? eq(visit.status, 'draft')
			: and(eq(visit.status, 'draft'), eq(visit.createdBy, me.id)),
		orderBy: desc(visit.date),
		with: { restaurant: { columns: { name: true } } }
	});
	return {
		nickname: me.nickname,
		drafts: drafts.map((d) => ({ id: d.id, date: d.date, restaurant: d.restaurant.name }))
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
