// The deployed Worker: SvelteKit's app plus the daily cron (avis reminders, restaurant coordinates).
// Not wrangler's `main`: the build overwrites that file with SvelteKit's own Worker.
import app from './.svelte-kit/cloudflare/_worker.js';

export default {
	fetch: app.fetch,
	async scheduled(controller, env, ctx) {
		// A token only this run knows, shared in memory: the daily route refuses anything else.
		const token = crypto.randomUUID();
		globalThis.cronToken = token;
		try {
			const request = new Request('https://goutetmeuniere.ch/daily', {
				method: 'POST',
				// Origin: SvelteKit refuses POSTs that don't come from the site itself.
				headers: { 'x-cron-token': token, origin: 'https://goutetmeuniere.ch' }
			});
			const response = await app.fetch(request, env, ctx);
			if (!response.ok) throw new Error(`Daily run failed: ${response.status}`);
			console.log('Daily', await response.text());
		} finally {
			delete globalThis.cronToken;
		}
	}
};
