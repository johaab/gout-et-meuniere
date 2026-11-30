import { error, redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { dev } from '$app/env';
import { verifyAccessJwt } from '#lib/server/access.js';
import { getOrCreateCritic, isAdmin } from '#lib/server/critic.js';

// Must match the Access application's paths (infra/access.tf).
const PROTECTED = ['/visits', '/me', '/admin'];
const DEV_EMAIL = 'dev@localhost'; // `dev` is false in production builds

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.critic = null;
	event.locals.isAdmin = false;
	const { pathname } = event.url;
	const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
	if (!isProtected) return resolve(event);

	const token = event.request.headers.get('cf-access-jwt-assertion');
	const email = dev ? DEV_EMAIL : token && (await verifyAccessJwt(token));
	if (!email) error(403, 'Accès refusé');

	const critic = await getOrCreateCritic(email);
	if (!critic) error(500, 'Critic not found');
	event.locals.critic = critic;
	event.locals.isAdmin = dev || isAdmin(email);

	// A nickname is required before anything else.
	if (!critic.nickname && pathname !== '/me') {
		redirect(303, `/me?next=${encodeURIComponent(pathname)}`);
	}

	return resolve(event);
};
