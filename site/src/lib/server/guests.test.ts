import { expect, it } from 'vitest';
import { hashToken, newToken } from './guests.js';

it('makes long, URL-safe, unique tokens', () => {
	const tokens = Array.from({ length: 100 }, newToken);
	expect(new Set(tokens).size).toBe(100);
	for (const t of tokens) expect(t).toMatch(/^[\w-]{43}$/); // 32 bytes in base64url
});

it('stores a stable hash, never the token itself', async () => {
	const token = newToken();
	const hash = await hashToken(token);
	expect(hash).toMatch(/^[0-9a-f]{64}$/);
	expect(hash).not.toContain(token);
	expect(await hashToken(token)).toBe(hash);
	expect(await hashToken(newToken())).not.toBe(hash);
});
