import { error } from '@sveltejs/kit';
import { and, asc, eq, inArray, isNotNull, isNull, ne, or } from 'drizzle-orm';
import { expectedRatings, toDayText } from '../labels.js';
import { visitResult, type Scores } from '../scores.js';
import { canRate } from './rules.js';
import { db } from './db/index.js';
import { member, restaurant, visit, visitAttendee } from './db/schema.js';

export async function getVisit(id: string) {
	const found = await db.query.visit.findFirst({
		where: eq(visit.id, Number(id)),
		with: {
			restaurant: true,
			creator: { columns: { nickname: true } },
			ratings: {
				with: {
					member: { columns: { nickname: true, kind: true } },
					destiny: { columns: { position: true, label: true } }
				}
			},
			attendees: { columns: { memberId: true }, with: { member: { columns: { nickname: true } } } },
			guests: { columns: { memberId: true }, with: { member: { columns: { nickname: true } } } }
		}
	});
	if (!found) error(404, 'Visite introuvable');
	return found;
}

/** Visit row → values for VisitForm. */
export const toFormValues = (
	v: typeof visit.$inferSelect & { attendees: { memberId: number }[] }
) => ({
	restaurantId: String(v.restaurantId),
	date: toDayText(v.date),
	priceChf: v.priceChf?.toString() ?? '',
	perchOrigin: v.perchOrigin ?? '',
	preparation: v.preparation ?? '',
	preparationOther: v.preparationOther ?? '',
	fishSauce: v.fishSauce ?? '',
	fishSauceOther: v.fishSauceOther ?? '',
	dipSauces: v.dipSauces ?? [],
	dipSaucesOther: v.dipSaucesOther ?? '',
	sides: v.sides ?? [],
	sidesOther: v.sidesOther ?? '',
	starter: v.starter ?? '',
	starterOther: v.starterOther ?? '',
	attendees: v.attendees.map((a) => String(a.memberId))
});

export const listRestaurants = () =>
	db.query.restaurant.findMany({ columns: { id: true, name: true }, orderBy: restaurant.name });

/** Checks needing the DB: restaurant exists, one visit per restaurant and day. */
export async function visitErrors(
	data: { restaurantId: number; date: string; attendees: number[] },
	ownId?: number
): Promise<Record<string, string> | null> {
	const found = await db.query.restaurant.findFirst({
		where: eq(restaurant.id, data.restaurantId)
	});
	if (!found) return { restaurantId: 'Restaurant inconnu.' };
	const twin = await db.query.visit.findFirst({
		where: and(
			eq(visit.restaurantId, data.restaurantId),
			eq(visit.date, data.date),
			ownId ? ne(visit.id, ownId) : undefined
		)
	});
	if (twin) return { date: 'Une visite existe déjà pour ce restaurant à cette date.' };
	if (data.attendees.length) {
		const known = await db.query.member.findMany({
			columns: { id: true },
			where: and(inArray(member.id, data.attendees), eq(member.kind, 'member'))
		});
		if (known.length !== data.attendees.length) return { attendees: 'Membre inconnu.' };
	}
	return null;
}

/**
 * Members with a nickname, for the attendees checkboxes (guests are invited apart).
 * Deactivated members only when already attending (`keep`), so an edit doesn't drop them.
 */
export const listMembers = (keep: number[] = []) =>
	db.query.member.findMany({
		columns: { id: true, nickname: true },
		where: and(
			isNotNull(member.nickname),
			eq(member.kind, 'member'),
			or(isNull(member.deactivatedAt), inArray(member.id, keep))
		),
		orderBy: asc(member.nickname)
	});

/** Statements replacing a visit's attendees, to run inside a db.batch (atomic on D1). */
export function replaceAttendees(visitId: number, memberIds: number[]) {
	const clear = db.delete(visitAttendee).where(eq(visitAttendee.visitId, visitId));
	return memberIds.length
		? ([
				clear,
				db.insert(visitAttendee).values(memberIds.map((memberId) => ({ visitId, memberId })))
			] as const)
		: ([clear] as const);
}

/** A visit as its card shows it: rating count, the viewer's part, and the score once closed. */
export const visitCard = (
	v: {
		id: number;
		date: string;
		status: 'draft' | 'open' | 'closed';
		priceChf: number | null;
		perchOrigin: string | null;
		ratings: (Scores & { memberId: number })[];
		attendees: { memberId: number }[];
		guests: { memberId: number }[];
	},
	me: number
) => ({
	id: v.id,
	date: v.date,
	status: v.status,
	ratings: v.ratings.length,
	expected: expectedRatings(v),
	ratedByMe: v.ratings.some((r) => r.memberId === me),
	canRate: canRate(v, me),
	score: v.status === 'closed' && v.ratings.length ? visitResult(v.ratings, v).score : null
});
