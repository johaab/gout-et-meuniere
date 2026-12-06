import { error, fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { member } from '#lib/server/db/schema.js';
import { saveNickname } from '#lib/server/member.js';
import { displayName } from '#lib/labels.js';
import { adminCrumb } from '#lib/crumbs.js';
import type { Actions, PageServerLoad } from './$types';

async function getMember(id: string) {
	const found = await db.query.member.findFirst({ where: eq(member.id, Number(id)) });
	if (!found) error(404, 'Membre introuvable');
	return found;
}

export const load: PageServerLoad = async ({ params }) => {
	const c = await getMember(params.id);
	const name = displayName(c.nickname, c.kind);
	return {
		crumbs: [
			adminCrumb(),
			{ href: `/admin/members/${c.id}`, label: name },
			{ href: `/admin/members/${c.id}/edit`, label: 'Modifier' }
		],
		nickname: c.nickname ?? ''
	};
};

export const actions: Actions = {
	default: async ({ params, request }) => {
		const c = await getMember(params.id);
		const nickname = String((await request.formData()).get('nickname') ?? '');
		const problem = await saveNickname(c.id, nickname);
		if (problem) return fail(400, { nickname, error: problem });
		redirect(303, `/admin/members/${c.id}`);
	}
};
