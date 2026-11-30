/** Only same-site paths, to avoid open redirects. */
export const safeNext = (next: string | null) =>
	next?.startsWith('/') && !next.startsWith('//') ? next : null;
