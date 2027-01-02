import { afterEach, expect, it, vi } from 'vitest';
import { NOT_FOUND, checkAddress } from './geocode.js';

const answer = (body: unknown, status = 200) =>
	vi.stubGlobal(
		'fetch',
		vi.fn(async () => new Response(JSON.stringify(body), { status }))
	);

afterEach(() => vi.unstubAllGlobals());

it('accepts an address the map knows, rejects one it does not', async () => {
	answer([{ lat: '46.52', lon: '6.63' }]);
	expect(await checkAddress('Rue Centrale 9, 1003 Lausanne')).toEqual({
		coordinates: { lat: 46.52, lng: 6.63 }
	});
	answer([]);
	expect(await checkAddress('Allée E. Ansermet 3, 1003 Lausanne')).toEqual({
		coordinates: null,
		error: NOT_FOUND
	});
});

it('lets the restaurant through when there is no address or the service is down', async () => {
	expect(await checkAddress('')).toEqual({ coordinates: null });
	answer({}, 503);
	expect(await checkAddress('Rue Centrale 9, 1003 Lausanne')).toEqual({ coordinates: null });
});
