import { desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.js';
import { visit } from '#lib/server/db/schema.js';
import { getOrCreateMember } from '#lib/server/member.js';
import { race } from '#lib/server/rankings.js';
import { canRate } from '#lib/server/rules.js';
import type { PageServerLoad } from './$types';

// The race leader, the last finished visit, and for a member the visit awaiting their avis.
export const load: PageServerLoad = async ({ locals }) => {
	const [ranked, last, pending] = await Promise.all([
		race(),
		db.query.visit.findFirst({
			where: eq(visit.status, 'closed'),
			orderBy: desc(visit.date),
			columns: { date: true },
			with: { restaurant: { columns: { name: true } } }
		}),
		locals.email ? awaitedAvis(locals.email) : undefined
	]);
	const leader = ranked[0];
	return {
		leader: leader && { name: leader.name, score: leader.score },
		last: last && { name: last.restaurant.name, date: last.date },
		pending
	};
};

async function awaitedAvis(email: string) {
	const me = await getOrCreateMember(email);
	if (!me?.nickname || me.deactivatedAt) return undefined;
	const open = await db.query.visit.findMany({
		where: eq(visit.status, 'open'),
		orderBy: desc(visit.date),
		columns: { id: true, status: true },
		with: {
			restaurant: { columns: { name: true } },
			attendees: { columns: { memberId: true } },
			ratings: { columns: { memberId: true } }
		}
	});
	const v = open.find((v) => canRate(v, me.id) && !v.ratings.some((r) => r.memberId === me.id));
	return v && { id: v.id, name: v.restaurant.name };
}
