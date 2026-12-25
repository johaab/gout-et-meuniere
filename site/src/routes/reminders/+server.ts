import { error, json } from '@sveltejs/kit';
import { sendReminders } from '#lib/server/reminders.js';
import { zurichDay, zurichHour } from '#lib/reminders.js';
import type { RequestHandler } from './$types';

// Called only by the cron entry (worker.js): it puts a one-time token in memory and in the
// request. Anyone else gets a 404. Cron runs at 7:00 and 8:00 UTC: this acts at 9:00 in Lausanne.
export const POST: RequestHandler = async ({ request }) => {
	const token = (globalThis as { reminderToken?: string }).reminderToken;
	if (!token || request.headers.get('x-reminder-token') !== token) error(404);
	const now = new Date();
	if (zurichHour(now) !== 9) return json({ skipped: true });
	return json(await sendReminders(zurichDay(now)));
};
