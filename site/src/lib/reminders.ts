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

/** One email per member, listing every visit still awaiting their avis. */
export function reminderMail(site: string, nickname: string | null, visits: AwaitedVisit[]) {
	const link = (v: AwaitedVisit) => `${site}/visits/${v.id}/rating`;
	const [first] = visits;
	const intro =
		visits.length === 1
			? [
					`La perche de ${first.restaurant} du ${formatDate(first.date)} attend encore ton avis :`,
					link(first)
				]
			: [
					'Ces perches attendent encore ton avis :',
					...visits.map((v) => `${v.restaurant} du ${formatDate(v.date)} : ${link(v)}`)
				];
	return {
		subject:
			visits.length === 1
				? `Ton avis sur ${first.restaurant} est attendu`
				: `${visits.length} perches attendent ton avis`,
		text: [
			nickname ? `Salut ${nickname},` : 'Salut,',
			'',
			...intro,
			'',
			`Pour ne plus recevoir ces rappels : ${site}/me#rappels`
		].join('\n')
	};
}
