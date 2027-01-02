import { asc, desc } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { ratingAverage } from '#lib/scores.js';
import { member, restaurant, restaurantSuggestion, visit } from '#lib/server/db/schema.js';
import { deleteExpiredSuggestions } from '#lib/server/suggestions.js';
import { accessTodo, restaurantTodo } from '#lib/server/todo.js';
import { displayName, expectedRatings } from '#lib/labels.js';
import { adminCrumb } from '#lib/crumbs.js';
import { locateMissing } from '#lib/server/geocode.js';
import type { Actions, PageServerLoad } from './$types';

const tabs = ['members', 'restaurants', 'visits', 'ratings', 'suggestions'] as const;

export const load: PageServerLoad = async ({ url }) => {
	const tab = tabs.find((t) => t === url.searchParams.get('tab')) ?? 'members';

	// Only the active tab's table is loaded.
	if (tab === 'suggestions') await deleteExpiredSuggestions();
	const [members, restaurants, visits, suggestions] = await Promise.all([
		tab === 'members'
			? db.query.member.findMany({
					orderBy: asc(member.nickname),
					with: { ratings: { columns: { id: true } } }
				})
			: [],
		tab === 'restaurants'
			? db.query.restaurant.findMany({
					orderBy: asc(restaurant.name),
					with: { visits: { columns: { id: true } } }
				})
			: [],
		tab === 'visits' || tab === 'ratings'
			? db.query.visit.findMany({
					orderBy: desc(visit.date),
					with: {
						restaurant: { columns: { name: true } },
						creator: { columns: { nickname: true } },
						ratings: { with: { member: { columns: { nickname: true, kind: true } } } },
						attendees: { columns: { memberId: true } },
						guests: { columns: { memberId: true } }
					}
				})
			: [],
		tab === 'suggestions'
			? db.query.restaurantSuggestion.findMany({ orderBy: desc(restaurantSuggestion.createdAt) })
			: []
	]);

	return {
		crumbs: [adminCrumb()],
		tab,
		members: members
			.filter((c) => c.kind === 'member')
			.map((c) => ({
				id: c.id,
				nickname: displayName(c.nickname),
				email: c.email,
				ratings: c.ratings.length,
				deactivated: c.deactivatedAt !== null,
				access: accessTodo(c) // MEMBER_EMAILS to update
			})),
		guests: members
			.filter((c) => c.kind === 'guest')
			.map((c) => ({ id: c.id, nickname: displayName(c.nickname), ratings: c.ratings.length })),
		restaurants: restaurants.map((r) => ({
			id: r.id,
			name: r.name,
			address: r.address,
			visits: r.visits.length,
			todo: restaurantTodo(r) // address to fix
		})),
		visits: visits.map((v) => ({
			id: v.id,
			date: v.date,
			restaurant: v.restaurant.name,
			status: v.status,
			creator: displayName(v.creator.nickname),
			ratings: v.ratings.length,
			expected: expectedRatings(v)
		})),
		suggestions: suggestions.map((s) => ({
			id: s.id,
			name: s.name,
			address: s.address,
			website: s.website,
			message: s.message,
			date: s.createdAt.toISOString().slice(0, 10)
		})),
		ratings: visits.flatMap((v) =>
			v.ratings.map((r) => ({
				id: r.id,
				visitId: v.id,
				date: v.date,
				restaurant: v.restaurant.name,
				member: displayName(r.member.nickname, r.member.kind),
				average: ratingAverage(r)
			}))
		)
	};
};

export const actions: Actions = {
	// « Rafraîchir la carte »: places the restaurants still missing from the map, flagged ones too.
	locate: async () => ({ placement: await locateMissing({ retryFlagged: true }) })
};
