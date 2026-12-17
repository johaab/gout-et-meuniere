import { error, redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { dev } from '$app/env';
import { devRoles, type DevRole } from '#lib/dev.js';
import { verifyAccessJwt } from '#lib/server/access.js';
import { getOrCreateMember, isAdmin, isAllowed, saveNickname } from '#lib/server/member.js';

// Must match the Access application's paths (infra/access.tf). Checked on the
// matched route, not the raw URL: "/%72estaurants" would otherwise slip through.
// The restaurant list is public; everything under it (details, new, edit) needs a login.
const PROTECTED = ['/visits', '/me', '/admin', '/restaurants/new', '/restaurants/[id]'];
// Dev only (`dev` is false in production builds): the role is picked on /dev/pages.
const DEV_EMAILS: Record<DevRole, string | null> = {
	anon: null,
	member: 'membre@localhost',
	admin: 'dev@localhost'
};

const SECURITY_HEADERS = {
	'X-Frame-Options': 'SAMEORIGIN', // no framing by other sites (the dev gallery frames our own pages)
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Strict-Transport-Security': 'max-age=15552000', // 180 days
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

export const handle: Handle = async ({ event, resolve }) => {
	const response = await authenticate({ event, resolve });
	for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
		response.headers.set(name, value);
	}
	return response;
};

const authenticate: Handle = async ({ event, resolve }) => {
	event.locals.member = null;
	event.locals.isAdmin = false;
	event.locals.loggedIn = false;
	event.locals.email = null;
	const route = event.route.id ?? '';
	const isProtected = PROTECTED.some((p) => route === p || route.startsWith(`${p}/`));

	// Protected paths: Access adds a JWT header. Public paths: a logged-in visitor
	// still sends Access's CF_Authorization cookie, holding the same JWT.
	const token =
		event.request.headers.get('cf-access-jwt-assertion') ?? event.cookies.get('CF_Authorization');
	const devRole = devRoles.find((r) => r === event.cookies.get('dev_role')) ?? 'admin';
	const email = dev ? DEV_EMAILS[devRole] : token && (await verifyAccessJwt(token));
	const allowed = Boolean(email) && (dev || isAllowed(email as string));
	if (!allowed) {
		if (isProtected)
			error(403, 'Désolé, ici on ne sert que de la perche. Les silures restent à la porte.');
		return resolve(event);
	}
	event.locals.loggedIn = true;
	event.locals.email = email as string;
	event.locals.isAdmin = dev ? devRole === 'admin' : isAdmin(email as string);
	if (!isProtected) return resolve(event); // no DB access needed on public pages

	if (route.startsWith('/admin') && !event.locals.isAdmin) error(403, 'Réservé aux admins');

	const member = await getOrCreateMember(email as string);
	if (!member) error(500, 'Membre introuvable');
	if (dev && !member.nickname && devRole === 'member') {
		await saveNickname(member.id, 'Membre test');
		member.nickname = 'Membre test';
	}
	// At once, whatever the lists say. Never admins: they'd have no way back in.
	if (member.deactivatedAt && !event.locals.isAdmin) error(403, 'Compte désactivé');
	event.locals.member = member;

	// A nickname is required before anything else.
	if (!member.nickname && route !== '/me') {
		redirect(303, `/me?next=${encodeURIComponent(event.url.pathname)}`);
	}

	return resolve(event);
};
