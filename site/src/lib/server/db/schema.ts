import { relations, sql } from 'drizzle-orm';
import {
	check,
	integer,
	primaryKey,
	real,
	sqliteTable,
	text,
	unique
} from 'drizzle-orm/sqlite-core';
import {
	fishSauces,
	memberKinds,
	preparations,
	starters,
	visitStatuses,
	wouldReturnAnswers,
	type DipSauce,
	type Side
} from '../../enums.js';

const timestamps = {
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date())
};

export const member = sqliteTable('member', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	email: text('email').unique(), // login, shown to admins only. Members only: guests have none
	nickname: text('nickname').unique(), // public; null until set on /me (guests: set at creation)
	kind: text('kind', { enum: memberKinds }).notNull().default('member'),
	deactivatedAt: integer('deactivated_at', { mode: 'timestamp' }), // left the group: avis kept, no access
	reminders: integer('reminders', { mode: 'boolean' }).notNull().default(true), // emails for awaited avis
	...timestamps
});

export const restaurant = sqliteTable('restaurant', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	address: text('address'),
	website: text('website'),
	// From the address (OpenStreetMap's geocoder), for the map. Null until found.
	lat: real('lat'),
	lng: real('lng'),
	// The daily run couldn't find the address: an admin has to fix it.
	unplaced: integer('unplaced', { mode: 'boolean' }).notNull().default(false),
	...timestamps
});

export const visit = sqliteTable('visit', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	restaurantId: integer('restaurant_id')
		.notNull()
		.references(() => restaurant.id),
	date: text('date').notNull(), // ISO date, YYYY-MM-DD
	priceChf: real('price_chf'),
	perchOrigin: text('perch_origin'), // ISO 3166 country code, null = unknown
	// Each choice list has an "other" option, detailed in the matching *_other text.
	preparation: text('preparation', { enum: preparations }),
	preparationOther: text('preparation_other'),
	fishSauce: text('fish_sauce', { enum: fishSauces }),
	fishSauceOther: text('fish_sauce_other'),
	dipSauces: text('dip_sauces', { mode: 'json' }).$type<DipSauce[]>(),
	dipSaucesOther: text('dip_sauces_other'),
	sides: text('sides', { mode: 'json' }).$type<Side[]>(), // null or [] = unknown
	sidesOther: text('sides_other'),
	starter: text('starter', { enum: starters }),
	starterOther: text('starter_other'),
	status: text('status', { enum: visitStatuses }).notNull().default('draft'),
	createdBy: integer('created_by')
		.notNull()
		.references(() => member.id),
	...timestamps
});

const score = (name: string) => integer(name);
const scoreCheck = (col: string) => sql.raw(`${col} IS NULL OR ${col} BETWEEN 1 AND 5`);

// Restaurants suggested by anyone on /restaurants/suggest, until an admin handles them.
// No personal data: only what the visitor tells about the restaurant.
export const restaurantSuggestion = sqliteTable('restaurant_suggestion', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	address: text('address').notNull(),
	website: text('website'),
	message: text('message'),
	...timestamps
});

// Members expected at a visit (optional): sets how many ratings to expect.
export const visitAttendee = sqliteTable(
	'visit_attendee',
	{
		visitId: integer('visit_id')
			.notNull()
			.references(() => visit.id, { onDelete: 'cascade' }),
		memberId: integer('member_id')
			.notNull()
			.references(() => member.id),
		...timestamps
	},
	(t) => [primaryKey({ columns: [t.visitId, t.memberId] })]
);

// A guest's personal link to rate one visit. Only the token's hash is stored.
export const guestInvite = sqliteTable(
	'guest_invite',
	{
		visitId: integer('visit_id')
			.notNull()
			.references(() => visit.id, { onDelete: 'cascade' }),
		memberId: integer('member_id')
			.notNull()
			.references(() => member.id, { onDelete: 'cascade' }),
		tokenHash: text('token_hash').notNull().unique(),
		...timestamps
	},
	(t) => [primaryKey({ columns: [t.visitId, t.memberId] })]
);

// Answers to "did the perch fulfil their destiny?", shown in `position` order.
export const destinyAnswer = sqliteTable('destiny_answer', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	label: text('label').notNull().unique(),
	position: integer('position').notNull(),
	...timestamps
});

export const rating = sqliteTable(
	'rating',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		visitId: integer('visit_id')
			.notNull()
			.references(() => visit.id),
		memberId: integer('member_id')
			.notNull()
			.references(() => member.id),
		fish: score('fish').notNull(),
		fries: score('fries'), // only if the plate has fries (see friesApply)
		sides: score('sides').notNull(),
		quantity: score('quantity').notNull(),
		service: score('service').notNull(),
		filletCount: integer('fillet_count'),
		wouldReturn: text('would_return', { enum: wouldReturnAnswers }).notNull(),
		comment: text('comment'),
		destinyId: integer('destiny_id').references(() => destinyAnswer.id),
		...timestamps
	},
	(t) => [
		unique().on(t.visitId, t.memberId),
		...['fish', 'fries', 'sides', 'quantity', 'service'].map((c) =>
			check(`${c}_range`, scoreCheck(c))
		)
	]
);

// For relational queries (db.query.visit.findFirst({ with: { restaurant: true } })).
export const memberRelations = relations(member, ({ many }) => ({ ratings: many(rating) }));
export const restaurantRelations = relations(restaurant, ({ many }) => ({ visits: many(visit) }));
export const visitRelations = relations(visit, ({ one, many }) => ({
	restaurant: one(restaurant, { fields: [visit.restaurantId], references: [restaurant.id] }),
	creator: one(member, { fields: [visit.createdBy], references: [member.id] }),
	ratings: many(rating),
	attendees: many(visitAttendee),
	guests: many(guestInvite)
}));
export const visitAttendeeRelations = relations(visitAttendee, ({ one }) => ({
	visit: one(visit, { fields: [visitAttendee.visitId], references: [visit.id] }),
	member: one(member, { fields: [visitAttendee.memberId], references: [member.id] })
}));
export const guestInviteRelations = relations(guestInvite, ({ one }) => ({
	visit: one(visit, { fields: [guestInvite.visitId], references: [visit.id] }),
	member: one(member, { fields: [guestInvite.memberId], references: [member.id] })
}));
export const ratingRelations = relations(rating, ({ one }) => ({
	visit: one(visit, { fields: [rating.visitId], references: [visit.id] }),
	destiny: one(destinyAnswer, { fields: [rating.destinyId], references: [destinyAnswer.id] }),
	member: one(member, { fields: [rating.memberId], references: [member.id] })
}));
