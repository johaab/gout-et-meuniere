import { env } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { member } from './db/schema.js';

export type Member = typeof member.$inferSelect;

/** Returns the member for this email, creating it on first login. */
export async function getOrCreateMember(email: string) {
	await db.insert(member).values({ email }).onConflictDoNothing();
	return db.query.member.findFirst({ where: eq(member.email, email) });
}

// Comma-separated email lists, Worker secrets set on deploy from the GitHub secrets.
const emails = (list: string | undefined) =>
	(list ?? '')
		.split(',')
		.map((e) => e.trim().toLowerCase())
		.filter(Boolean);

export const isAdmin = (email: string) => emails(env.ADMIN_EMAILS).includes(email);

/**
 * Allowed right now: an Access session lasts 30 days, so someone removed from
 * CRITIC_EMAILS would otherwise keep access until it expires.
 */
export const isAllowed = (email: string) =>
	isAdmin(email) || emails(env.CRITIC_EMAILS).includes(email);
