import { error } from '@sveltejs/kit';
import { and, asc, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { toDayText } from '../labels.js';
import { db } from './db/index.js';
import { member, restaurant, visit, visitAttendee } from './db/schema.js';

export async function getVisit(id: string) {
	const found = await db.query.visit.findFirst({
		where: eq(visit.id, Number(id)),
		with: {
			restaurant: true,
			creator: { columns: { nickname: true } },
			ratings: { with: { member: { columns: { nickname: true } } } },
			attendees: { columns: { memberId: true }, with: { member: { columns: { nickname: true } } } }
		}
	});
	if (!found) error(404, 'Visite introuvable');
	return found;
}

/** The visit's creator and admins manage a visit. */
export const canManage = (v: { createdBy: number }, locals: App.Locals) =>
	locals.isAdmin || v.createdBy === locals.member?.id;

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
			where: inArray(member.id, data.attendees)
		});
		if (known.length !== data.attendees.length) return { attendees: 'Membre inconnu.' };
	}
	return null;
}

/** Members with a nickname, for the attendees checkboxes. */
export const listMembers = () =>
	db.query.member.findMany({
		columns: { id: true, nickname: true },
		where: isNotNull(member.nickname),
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

/** Who may rate: anyone while no attendees are listed, else only the attendees. */
export const canRate = (
	v: { status: string; attendees: { memberId: number }[] },
	memberId: number
) =>
	v.status === 'open' &&
	(v.attendees.length === 0 || v.attendees.some((a) => a.memberId === memberId));

/** Drafts are visible to their creator and admins only. */
export function assertVisible(v: { status: string; createdBy: number }, locals: App.Locals) {
	if (v.status === 'draft' && !canManage(v, locals)) error(404, 'Visite introuvable');
}
