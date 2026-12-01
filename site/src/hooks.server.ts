import { error, redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { dev } from '$app/env';
import { verifyAccessJwt } from '#lib/server/access.js';
import { getOrCreateMember, isAdmin } from '#lib/server/member.js';

// Must match the Access application's paths (infra/access.tf).
const PROTECTED = ['/visits', '/me', '/admin', '/restaurants'];
const DEV_EMAIL = 'dev@localhost'; // `dev` is false in production builds

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.member = null;
	event.locals.isAdmin = false;
	const { pathname } = event.url;
	const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));

	// Protected paths: Access adds a JWT header. Public paths: a logged-in visitor
	// still sends Access's CF_Authorization cookie, holding the same JWT.
	const token =
		event.request.headers.get('cf-access-jwt-assertion') ?? event.cookies.get('CF_Authorization');
	const email = dev ? DEV_EMAIL : token && (await verifyAccessJwt(token));
	if (!email) {
		if (isProtected) error(403, 'Accès refusé');
		return resolve(event);
	}
	event.locals.isAdmin = dev || isAdmin(email);
	if (!isProtected) return resolve(event); // no DB access needed on public pages

	const member = await getOrCreateMember(email);
	if (!member) error(500, 'Member not found');
	event.locals.member = member;

	// A nickname is required before anything else.
	if (!member.nickname && pathname !== '/me') {
		redirect(303, `/me?next=${encodeURIComponent(pathname)}`);
	}

	return resolve(event);
};
