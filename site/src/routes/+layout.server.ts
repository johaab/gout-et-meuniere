import { adminTodo } from '#lib/server/todo.js';
import type { LayoutServerLoad } from './$types';

// Known on protected routes only (Access sends no identity on public pages).
export const load: LayoutServerLoad = async ({ locals }) => ({
	isAdmin: locals.isAdmin,
	loggedIn: locals.loggedIn,
	adminTodo: locals.isAdmin ? await adminTodo() : null // count on the gear
});
