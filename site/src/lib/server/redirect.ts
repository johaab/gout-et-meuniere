/** `next` only if it stays on our site (blocks "//evil.com", "/\evil.com"…). */
export function safeNext(next: string | null, origin: string) {
	if (!next) return null;
	try {
		const url = new URL(next, origin);
		return url.origin === origin ? url.pathname + url.search : null;
	} catch {
		return null;
	}
}
