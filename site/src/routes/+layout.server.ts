import type { LayoutServerLoad } from './$types';

// Known on protected routes only (Access sends no identity on public pages).
export const load: LayoutServerLoad = ({ locals }) => ({
	isAdmin: locals.isAdmin,
	loggedIn: locals.loggedIn
});
