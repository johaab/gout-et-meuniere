import { error } from '@sveltejs/kit';
import { and, asc, eq, inArray, isNotNull, ne } from 'drizzle-orm';
import { toDayText } from '../labels.js';
import { db } from './db/index.js';
import { critic, restaurant, visit, visitAttendee } from './db/schema.js';

export async function getVisit(id: string) {
	const found = await db.query.visit.findFirst({
		where: eq(visit.id, Number(id)),
		with: {
			restaurant: true,
			creator: true,
			ratings: { with: { critic: true } },
			attendees: { columns: { criticId: true } }
		}
	});
	if (!found) error(404, 'Visite introuvable');
	return found;
}

/** The visit's creator and admins manage a visit. */
export const canManage = (v: { createdBy: number }, locals: App.Locals) =>
	locals.isAdmin || v.createdBy === locals.critic?.id;

/** Visit row → values for VisitForm. */
export const toFormValues = (
	v: typeof visit.$inferSelect & { attendees: { criticId: number }[] }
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
	attendees: v.attendees.map((a) => String(a.criticId))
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
		const known = await db.query.critic.findMany({
			columns: { id: true },
			where: inArray(critic.id, data.attendees)
		});
		if (known.length !== data.attendees.length) return { attendees: 'Membre inconnu.' };
	}
	return null;
}

/** Members with a nickname, for the attendees checkboxes. */
export const listMembers = () =>
	db.query.critic.findMany({
		columns: { id: true, nickname: true },
		where: isNotNull(critic.nickname),
		orderBy: asc(critic.nickname)
	});

/** Replaces a visit's attendees. */
export async function saveAttendees(visitId: number, criticIds: number[]) {
	await db.delete(visitAttendee).where(eq(visitAttendee.visitId, visitId));
	if (criticIds.length) {
		await db.insert(visitAttendee).values(criticIds.map((criticId) => ({ visitId, criticId })));
	}
}
