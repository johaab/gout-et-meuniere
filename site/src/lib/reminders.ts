import { formatDate } from './labels.js';

const zurich = (options: Intl.DateTimeFormatOptions) =>
	new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', ...options });

/** Today in Lausanne, as YYYY-MM-DD. */
export const zurichDay = (now: Date) => zurich({}).format(now);

/** The hour in Lausanne, 0 to 23. */
export const zurichHour = (now: Date) =>
	Number(zurich({ hour: 'numeric', hourCycle: 'h23' }).format(now));

/** Days from one YYYY-MM-DD to another. */
export const daysBetween = (from: string, to: string) =>
	Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Remind 2 and 5 days after the lunch, then every week. */
export const reminderDue = (days: number) =>
	days === 2 || days === 5 || (days > 5 && (days - 5) % 7 === 0);

export type AwaitedVisit = { id: number; restaurant: string; date: string };

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** One email per member, listing every visit still awaiting their avis. Text and HTML. */
export function reminderMail(site: string, nickname: string | null, visits: AwaitedVisit[]) {
	const url = (v: AwaitedVisit) => `${site}/visits/${v.id}/rating`;
	const label = (v: AwaitedVisit) => `${v.restaurant} du ${formatDate(v.date)}`;
	const a = (href: string, text: string) => `<a href="${href}">${escape(text)}</a>`;
	const [first] = visits;
	const single = visits.length === 1;
	const hello = nickname ? `Salut ${nickname},` : 'Salut,';
	const optOut = `${site}/me#rappels`;

	const text = [
		hello,
		'',
		...(single
			? [`La perche de ${label(first)} attend encore ton avis :`, url(first)]
			: [
					'Ces perches attendent encore ton avis :',
					...visits.map((v) => `• ${label(v)} : ${url(v)}`)
				]),
		'',
		`Pour ne plus recevoir ces rappels : ${optOut}`
	].join('\n');

	// Inline styles only: mail apps drop <style> blocks and classes.
	const html = [
		'<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5">',
		`<p>${escape(hello)}</p>`,
		single
			? `<p>La perche de ${a(url(first), label(first))} attend encore ton avis.</p>`
			: '<p>Ces perches attendent encore ton avis :</p><ul>' +
				visits.map((v) => `<li>${a(url(v), label(v))}</li>`).join('') +
				'</ul>',
		`<p style="font-size:13px;color:#888">Pour ne plus recevoir ces rappels, ${a(optOut, 'désactive-les sur ton profil')}.</p>`,
		'</div>'
	].join('');

	return {
		subject: single
			? `Ton avis sur ${first.restaurant} est attendu`
			: `${visits.length} perches attendent ton avis`,
		text,
		html
	};
}
