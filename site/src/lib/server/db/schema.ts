import { sql } from 'drizzle-orm';
import { check, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

const timestamps = {
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.default(sql`(unixepoch())`)
		.$onUpdate(() => new Date())
};

export const critic = sqliteTable('critic', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	email: text('email').notNull().unique(), // login only, never rendered
	nickname: text('nickname').unique(), // public; null until set on /me
	isAdmin: integer('is_admin', { mode: 'boolean' }).notNull().default(false),
	...timestamps
});

export const restaurant = sqliteTable('restaurant', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	address: text('address'),
	website: text('website'),
	lat: real('lat'),
	lng: real('lng'),
	...timestamps
});

export const visitStatuses = ['draft', 'open', 'closed'] as const;
export const cookings = ['meuniere', 'fried', 'other'] as const;
export const sauces = ['tartare', 'lemon_butter', 'herb_butter', 'cream', 'none', 'other'] as const;
export const starters = ['none', 'salad', 'soup', 'other'] as const;

export const visit = sqliteTable('visit', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	restaurantId: integer('restaurant_id')
		.notNull()
		.references(() => restaurant.id),
	date: text('date').notNull(), // ISO date, YYYY-MM-DD
	priceChf: real('price_chf'),
	perchOrigin: text('perch_origin'), // ISO 3166 country code, null = unknown
	hasFries: integer('has_fries', { mode: 'boolean' }),
	otherSides: text('other_sides'),
	cooking: text('cooking', { enum: cookings }),
	sauces: text('sauces', { mode: 'json' }).$type<(typeof sauces)[number][]>(),
	starter: text('starter', { enum: starters }),
	preparationNotes: text('preparation_notes'),
	status: text('status', { enum: visitStatuses }).notNull().default('draft'),
	createdBy: integer('created_by')
		.notNull()
		.references(() => critic.id),
	...timestamps
});

export const wouldReturnAnswers = ['yes', 'maybe', 'no'] as const;

const score = (name: string) => integer(name);
const scoreCheck = (col: string) => sql.raw(`${col} IS NULL OR ${col} BETWEEN 1 AND 5`);

export const rating = sqliteTable(
	'rating',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		visitId: integer('visit_id')
			.notNull()
			.references(() => visit.id),
		criticId: integer('critic_id')
			.notNull()
			.references(() => critic.id),
		fish: score('fish').notNull(),
		fries: score('fries'), // only if visit.has_fries
		sides: score('sides').notNull(),
		quantity: score('quantity').notNull(),
		value: score('value').notNull(),
		service: score('service').notNull(),
		filletCount: integer('fillet_count'),
		wouldReturn: text('would_return', { enum: wouldReturnAnswers }).notNull(),
		comment: text('comment'),
		destiny: text('destiny'),
		...timestamps
	},
	(t) => [
		unique().on(t.visitId, t.criticId),
		...['fish', 'fries', 'sides', 'quantity', 'value', 'service'].map((c) =>
			check(`${c}_range`, scoreCheck(c))
		)
	]
);
