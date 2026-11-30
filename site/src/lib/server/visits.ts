import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { restaurant, visit } from './db/schema.js';

export async function getVisit(id: string) {
	const found = await db.query.visit.findFirst({
		where: eq(visit.id, Number(id)),
		with: { restaurant: true, creator: true, ratings: { with: { critic: true } } }
	});
	if (!found) error(404, 'Visite introuvable');
	return found;
}

/** The visit's creator and admins manage a visit. */
export const canManage = (v: { createdBy: number }, locals: App.Locals) =>
	locals.isAdmin || v.createdBy === locals.critic?.id;

/** Visit row → values for VisitForm. */
export const toFormValues = (v: typeof visit.$inferSelect) => ({
	restaurantId: String(v.restaurantId),
	date: v.date,
	priceChf: v.priceChf?.toString() ?? '',
	perchOrigin: v.perchOrigin ?? '',
	hasFries: v.hasFries === null ? '' : v.hasFries ? 'yes' : 'no',
	otherSides: v.otherSides ?? '',
	cooking: v.cooking ?? '',
	sauces: v.sauces ?? [],
	starter: v.starter ?? '',
	preparationNotes: v.preparationNotes ?? ''
});

export const listRestaurants = () =>
	db.query.restaurant.findMany({ columns: { id: true, name: true }, orderBy: restaurant.name });
