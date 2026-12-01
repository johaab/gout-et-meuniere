// Permission rules on visits: pure functions, no database access.
import { error } from '@sveltejs/kit';

/** The visit's creator and admins manage a visit. */
export const canManage = (v: { createdBy: number }, locals: App.Locals) =>
	locals.isAdmin || v.createdBy === locals.member?.id;

/** Who may rate: anyone while no attendees are listed, else only the attendees. */
export const canRate = (
	v: { status: string; attendees: { memberId: number }[] },
	memberId: number
) =>
	v.status === 'open' &&
	(v.attendees.length === 0 || v.attendees.some((a) => a.memberId === memberId));

/** Drafts are visible to their creator and admins only. */
export function assertVisible(v: { status: string; createdBy: number }, locals: App.Locals) {
	if (v.status === 'draft' && !canManage(v, locals)) error(404, 'Visite introuvable');
}
