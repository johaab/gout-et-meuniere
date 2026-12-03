import { env } from 'cloudflare:workers';
import { dev } from '$app/env';

// Cloudflare's official test secret: always passes, for local development only.
const DEV_SECRET = '1x0000000000000000000000000000000AA';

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
