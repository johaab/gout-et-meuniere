import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { member } from './db/schema.js';
import { isAllowed } from './member.js';
import { pendingSuggestions } from './suggestions.js';

/** Members whose email isn't on the allow-list yet (MEMBER_EMAILS, read on each request). */
export const awaitingAccess = (m: { kind: string; email: string | null }) =>
	m.kind === 'member' && m.email !== null && !isAllowed(m.email);

/** What waits for an admin: access to give, suggestions to review. */
export async function adminTodo() {
	const [members, suggestions] = await Promise.all([
		db.query.member.findMany({
			columns: { kind: true, email: true },
			where: eq(member.kind, 'member')
		}),
		pendingSuggestions()
	]);
	return { access: members.filter(awaitingAccess).length, suggestions };
}
