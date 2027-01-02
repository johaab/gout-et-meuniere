import { and, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { db } from './db/index.js';
import { restaurant } from './db/schema.js';

// OpenStreetMap's free geocoder. Its policy: at most 1 request a second, and say who's asking.
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const HEADERS = { 'User-Agent': 'goutetmeuniere.ch restaurant map' };

/** Coordinates of a Swiss address, or null when not found or the service fails. */
export async function geocode(address: string) {
	const url = `${NOMINATIM}?${new URLSearchParams({ q: address, format: 'jsonv2', limit: '1', countrycodes: 'ch' })}`;
	try {
		const res = await fetch(url, { headers: HEADERS });
		if (!res.ok) return null;
		const [hit]: { lat: string; lon: string }[] = await res.json();
		return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
	} catch {
		return null;
	}
}

/** Saves a restaurant's coordinates from its address (cleared when there's none or it's not found). */
export async function locateRestaurant(id: number, address: string | null) {
	const found = address ? await geocode(address) : null;
	await db
		.update(restaurant)
		.set({ lat: found?.lat ?? null, lng: found?.lng ?? null })
		.where(eq(restaurant.id, id));
}

/** Daily catch-up: restaurants with an address but no coordinates yet, a few at a time. */
export async function locateMissing(limit = 10) {
	const missing = await db.query.restaurant.findMany({
		where: and(isNotNull(restaurant.address), isNull(restaurant.lat)),
		columns: { id: true, address: true },
		orderBy: sql`random()`, // addresses never found don't block the others
		limit
	});
	for (const [i, r] of missing.entries()) {
		if (i) await new Promise((done) => setTimeout(done, 1100));
		await locateRestaurant(r.id, r.address);
	}
	return missing.length;
}
