import { error } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';
import { and, eq, ne, sql } from 'drizzle-orm';
import { db } from './db/index.js';
import { member } from './db/schema.js';
import { nicknameSchema } from './validation.js';

export type Member = typeof member.$inferSelect;

/** Returns the member for this email, creating it on first login. */
export async function getOrCreateMember(email: string) {
	await db.insert(member).values({ email }).onConflictDoNothing();
	return db.query.member.findFirst({ where: eq(member.email, email) });
}

// Email lists, Worker secrets set on deploy from the GitHub secrets. Any email-looking
// text counts, so a plain list, JSON or stray quotes all work (same rule as infra/access.tf).
const emails = (list: string | undefined): string[] =>
	(list ?? '').toLowerCase().match(/[^\s"',[\]]+@[^\s"',[\]]+/g) ?? [];

export const isAdmin = (email: string) => emails(env.ADMIN_EMAILS).includes(email);

/**
 * Allowed right now: an Access session lasts 30 days, so someone removed from
 * MEMBER_EMAILS would otherwise keep access until it expires.
 */
export const isAllowed = (email: string) =>
	isAdmin(email) || emails(env.MEMBER_EMAILS).includes(email);

/** The logged-in member on a protected route (the hook guarantees it, this fails closed). */
export function currentMember(locals: App.Locals) {
	if (!locals.member) error(403, 'Accès refusé');
	return locals.member;
}

/** Validates and saves a nickname (unique, ignoring case). Returns an error message or null. */
export async function saveNickname(memberId: number, raw: string) {
	const parsed = nicknameSchema.safeParse(raw);
	if (!parsed.success) return parsed.error.issues[0].message;
	const taken = await db.query.member.findFirst({
		where: and(sql`lower(${member.nickname}) = lower(${parsed.data})`, ne(member.id, memberId))
	});
	if (taken) return 'Ce surnom est déjà pris.';
	await db.update(member).set({ nickname: parsed.data }).where(eq(member.id, memberId));
	return null;
}
