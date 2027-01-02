import { and, eq, isNotNull, isNull } from 'drizzle-orm';
import { db } from './db/index.js';
import { restaurant } from './db/schema.js';

// OpenStreetMap's free geocoder. Its policy: at most 1 request a second, and say who's asking.
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const HEADERS = { 'User-Agent': 'goutetmeuniere.ch restaurant map' };

type Coordinates = { lat: number; lng: number };

/** Coordinates of a Swiss address, null when not found. Throws when the service fails. */
export async function geocode(address: string): Promise<Coordinates | null> {
	const query = new URLSearchParams({
		q: address,
		format: 'jsonv2',
		limit: '1',
		countrycodes: 'ch'
	});
	const res = await fetch(`${NOMINATIM}?${query}`, { headers: HEADERS });
	if (!res.ok) throw new Error(`Nominatim ${res.status}`);
	const [hit]: { lat: string; lon: string }[] = await res.json();
	return hit ? { lat: Number(hit.lat), lng: Number(hit.lon) } : null;
}

export const NOT_FOUND = 'Adresse introuvable sur la carte. Vérifie le nom de la rue, en entier.';

/**
 * Coordinates for a restaurant form: an error when the address isn't found. When the service
 * is down, the restaurant is saved without them and the daily run places it later.
 */
export async function checkAddress(
	address: string
): Promise<{ coordinates: Coordinates | null; error?: string }> {
	try {
		const coordinates = await geocode(address);
		return coordinates ? { coordinates } : { coordinates: null, error: NOT_FOUND };
	} catch {
		return { coordinates: null };
	}
}

/**
 * Places restaurants without coordinates, a few at a time. Not found: flagged for admins.
 * The daily run skips those already flagged, an admin's refresh tries them again.
 */
export async function locateMissing({ retryFlagged = false, limit = 10 } = {}) {
	const missing = await db.query.restaurant.findMany({
		where: and(
			isNotNull(restaurant.address),
			isNull(restaurant.lat),
			retryFlagged ? undefined : eq(restaurant.unplaced, false)
		),
		columns: { id: true, address: true },
		limit
	});
	const result = { located: 0, unplaced: 0, unreachable: 0 };
	for (const [i, r] of missing.entries()) {
		if (i) await new Promise((done) => setTimeout(done, 1100));
		const found = await geocode(r.address!).catch(() => undefined);
		if (found === undefined) {
			result.unreachable++; // retried on the next run
			continue;
		}
		await db
			.update(restaurant)
			.set(found ?? { unplaced: true })
			.where(eq(restaurant.id, r.id));
		result[found ? 'located' : 'unplaced']++;
	}
	return result;
}
