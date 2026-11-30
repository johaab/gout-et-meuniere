import { env } from 'cloudflare:workers';
import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { critic } from './db/schema.js';

export type Critic = typeof critic.$inferSelect;

/** Returns the critic for this email, creating it on first login. */
export async function getOrCreateCritic(email: string) {
	await db.insert(critic).values({ email }).onConflictDoNothing();
	return db.query.critic.findFirst({ where: eq(critic.email, email) });
}

/** Admins are listed in the ADMIN_EMAILS secret (comma-separated, from GitHub). */
export function isAdmin(email: string) {
	return (env.ADMIN_EMAILS ?? '')
		.split(',')
		.map((e) => e.trim().toLowerCase())
		.includes(email);
}
