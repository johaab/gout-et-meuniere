import { env } from 'cloudflare:workers';
import { dev } from '$app/env';
import { eq } from 'drizzle-orm';
import { db } from './db/index.js';
import { visit } from './db/schema.js';
import { isAllowed } from './member.js';
import { formatDate } from '../labels.js';
import { daysBetween, reminderDue } from '../reminders.js';

const SITE = 'https://goutetmeuniere.ch';
const FROM = { name: 'Goût&Meunière', email: 'no-reply@goutetmeuniere.ch' };

/** Members still awaited on an open visit whose reminder day is today. */
export async function dueReminders(today: string) {
	const visits = await db.query.visit.findMany({
		where: eq(visit.status, 'open'),
		columns: { id: true, date: true },
		with: {
			restaurant: { columns: { name: true } },
			ratings: { columns: { memberId: true } },
			attendees: { with: { member: true } }
		}
	});
	return visits
		.filter((v) => reminderDue(daysBetween(v.date, today)))
		.flatMap((v) =>
			v.attendees
				.map((a) => a.member)
				.filter(
					(m): m is typeof m & { email: string } =>
						m.kind === 'member' &&
						!!m.email &&
						!m.deactivatedAt &&
						m.reminders &&
						isAllowed(m.email) &&
						!v.ratings.some((r) => r.memberId === m.id)
				)
				.map((m) => ({
					to: m.email,
					subject: `Ton avis sur ${v.restaurant.name} est attendu`,
					text: [
						`Salut ${m.nickname ?? ''},`.replace(' ,', ','),
						'',
						`La perche de ${v.restaurant.name} du ${formatDate(v.date)} attend encore ton avis :`,
						`${SITE}/visits/${v.id}/rating`,
						'',
						`Pour ne plus recevoir ces rappels : ${SITE}/me#rappels`
					].join('\n')
				}))
		);
}

/** Sends today's reminders. Without SMTP credentials, only counts them (an error outside dev). */
export async function sendReminders(today: string) {
	const mails = await dueReminders(today);
	if (!mails.length) return { due: 0, sent: 0 };
	if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASSWORD) {
		if (!dev) console.error('Reminders not sent: SMTP_HOST, SMTP_USER or SMTP_PASSWORD missing');
		return { due: mails.length, sent: 0 };
	}
	// Loaded here: it needs cloudflare:sockets, which the build (in Node) can't load.
	const { WorkerMailer } = await import('worker-mailer');
	const mailer = await WorkerMailer.connect({
		host: env.SMTP_HOST,
		port: 465, // TLS from the start
		secure: true,
		credentials: { username: env.SMTP_USER, password: env.SMTP_PASSWORD },
		authType: 'plain'
	});
	let sent = 0;
	try {
		for (const mail of mails) {
			try {
				await mailer.send({ from: FROM, ...mail });
				sent++;
			} catch (e) {
				console.error('Reminder not sent', e); // one bad address doesn't stop the others
			}
		}
	} finally {
		await mailer.close();
	}
	return { due: mails.length, sent };
}
