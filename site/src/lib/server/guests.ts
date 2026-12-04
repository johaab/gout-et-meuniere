import { and, eq } from 'drizzle-orm';
import { nicknameHolder } from './member.js';
import { db } from './db/index.js';
import { guestInvite, member } from './db/schema.js';
import { nicknameSchema } from './validation.js';

const toHex = (bytes: ArrayBuffer) =>
	[...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');

/** SHA-256 of a token: what we store, so a leaked database holds no working link. */
export const hashToken = async (token: string) =>
	toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token)));

/** 32 random bytes, URL-safe: impossible to guess. */
export function newToken() {
	const bytes = crypto.getRandomValues(new Uint8Array(32));
	return btoa(String.fromCharCode(...bytes))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=+$/, '');
}

/**
 * The guest with this nickname, created if the nickname is free. A member's nickname is
 * refused: nobody can rate in a member's name. Returns the guest id or an error message.
 */
export async function findOrCreateGuest(raw: string) {
	const parsed = nicknameSchema.safeParse(raw);
	if (!parsed.success) return { error: parsed.error.issues[0].message };
	const same = await nicknameHolder(parsed.data);
	if (same?.kind === 'member') return { error: 'Ce surnom est celui d’un membre.' };
	if (same) return { id: same.id };
	// Two invites at once: the second insert hits the unique nickname and reuses the first.
	await db.insert(member).values({ nickname: parsed.data, kind: 'guest' }).onConflictDoNothing();
	const created = await db.query.member.findFirst({ where: eq(member.nickname, parsed.data) });
	return created?.kind === 'guest'
		? { id: created.id }
		: { error: 'Ce surnom est celui d’un membre.' };
}

/** Creates or renews a guest's link to a visit: the previous link stops working. */
export async function renewInvite(visitId: number, memberId: number) {
	const token = newToken();
	const tokenHash = await hashToken(token);
	await db
		.insert(guestInvite)
		.values({ visitId, memberId, tokenHash })
		.onConflictDoUpdate({
			target: [guestInvite.visitId, guestInvite.memberId],
			set: { tokenHash }
		});
	return token;
}

export const removeInvite = (visitId: number, memberId: number) =>
	db
		.delete(guestInvite)
		.where(and(eq(guestInvite.visitId, visitId), eq(guestInvite.memberId, memberId)));

/** The invite behind a link, with its guest, or undefined. */
export const findInvite = async (token: string) =>
	db.query.guestInvite.findFirst({
		where: eq(guestInvite.tokenHash, await hashToken(token)),
		with: { member: { columns: { id: true, nickname: true } } }
	});

/** Guests' nicknames, for suggestions when inviting. */
export const listGuests = () =>
	db.query.member.findMany({
		columns: { id: true, nickname: true },
		where: eq(member.kind, 'guest'),
		orderBy: member.nickname
	});
