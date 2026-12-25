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
