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

/** Admins are listed in the ADMIN_EMAILS secret (comma-separated, from GitHub). */
export function isAdmin(email: string) {
	return (env.ADMIN_EMAILS ?? '')
		.split(',')
		.map((e) => e.trim().toLowerCase())
		.includes(email);
}
