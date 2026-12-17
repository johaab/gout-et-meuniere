import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { race } from '#lib/server/rankings.js';
import type { PageServerLoad } from './$types';

// The home's proof line: the race leader and the last finished visit.
export const load: PageServerLoad = async () => {
	const [ranked, last] = await Promise.all([
		race(),
		db.query.visit.findFirst({
			where: eq(visit.status, 'closed'),
			orderBy: desc(visit.date),
			columns: { date: true },
			with: { restaurant: { columns: { name: true } } }
		})
	]);
	const leader = ranked[0];
	return {
		leader: leader && { id: leader.id, name: leader.name, score: leader.score },
		last: last && { name: last.restaurant.name, date: last.date }
	};
};
