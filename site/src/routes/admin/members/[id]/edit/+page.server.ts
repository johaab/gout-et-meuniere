import { error, fail, redirect } from '@sveltejs/kit';
import { and, eq, ne, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { member } from '#lib/server/db/schema.js';
import { nicknameSchema } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

async function getMember(locals: App.Locals, id: string) {
	if (!locals.isAdmin) error(403, 'Réservé aux admins.');
	const found = await db.query.member.findFirst({ where: eq(member.id, Number(id)) });
	if (!found) error(404, 'Membre introuvable');
	return found;
}

export const load: PageServerLoad = async ({ locals, params }) => {
	const c = await getMember(locals, params.id);
	const name = c.nickname ?? 'Sans surnom';
	return {
		crumbs: [
			{ href: '/admin', label: 'Administration' },
			{ href: `/admin/members/${c.id}`, label: name },
			{ href: `/admin/members/${c.id}/edit`, label: 'Modifier' }
		],
		nickname: c.nickname ?? ''
	};
};

export const actions: Actions = {
	default: async ({ locals, params, request }) => {
		const c = await getMember(locals, params.id);
		const raw = String((await request.formData()).get('nickname') ?? '');
		const parsed = nicknameSchema.safeParse(raw);
		if (!parsed.success) return fail(400, { nickname: raw, error: parsed.error.issues[0].message });
		const taken = await db.query.member.findFirst({
			where: and(sql`lower(${member.nickname}) = lower(${parsed.data})`, ne(member.id, c.id))
		});
		if (taken) return fail(400, { nickname: parsed.data, error: 'Ce surnom est déjà pris.' });

		await db.update(member).set({ nickname: parsed.data }).where(eq(member.id, c.id));
		redirect(303, `/admin/members/${c.id}`);
	}
};
