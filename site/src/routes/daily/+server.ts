import { error, json } from '@sveltejs/kit';
import { locateMissing } from '#lib/server/geocode.js';
import { sendReminders } from '#lib/server/reminders.js';
import { zurichDay, zurichHour } from '#lib/reminders.js';
import type { RequestHandler } from './$types';

// Called only by the cron entry (worker.js): it puts a one-time token in memory and in the
// request. Anyone else gets a 404. Cron runs at 7:00 and 8:00 UTC: this acts at 9:00 in Lausanne.
export const POST: RequestHandler = async ({ request }) => {
	const token = (globalThis as { cronToken?: string }).cronToken;
	if (!token || request.headers.get('x-cron-token') !== token) error(404);
	const now = new Date();
	if (zurichHour(now) !== 9) return json({ skipped: true });
	return json({
		reminders: await sendReminders(zurichDay(now)),
		restaurants: await locateMissing()
	});
};
