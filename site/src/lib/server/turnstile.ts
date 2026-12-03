import { env } from 'cloudflare:workers';
import { dev } from '$app/env';

// Cloudflare's official test keys: always pass, for local development only (the real
// widget only accepts our domain).
const DEV_SITEKEY = '1x00000000000000000000AA';
const DEV_SECRET = '1x0000000000000000000000000000000AA';

export const turnstileSitekey = () => (dev ? DEV_SITEKEY : env.TURNSTILE_SITEKEY);

/** Checks the Turnstile token a form sent (fails closed when anything is missing). */
export async function verifyTurnstile(token: string | null, ip: string | null) {
	const secret = env.TURNSTILE_SECRET ?? (dev ? DEV_SECRET : undefined);
	if (!secret || !token) return false;
	const body = new URLSearchParams({ secret, response: token });
	if (ip) body.set('remoteip', ip);
	try {
		const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
			method: 'POST',
			body
		});
		const result: { success?: boolean } = await res.json();
		return result.success === true;
	} catch {
		return false;
	}
}
