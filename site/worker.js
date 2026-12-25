// The deployed Worker: SvelteKit's app plus the daily cron that sends avis reminders.
// Not wrangler's `main`: the build overwrites that file with SvelteKit's own Worker.
import app from './.svelte-kit/cloudflare/_worker.js';

export default {
	fetch: app.fetch,
	async scheduled(controller, env, ctx) {
		// A token only this run knows, shared in memory: the reminders route refuses anything else.
		const token = crypto.randomUUID();
		globalThis.reminderToken = token;
		try {
			const request = new Request('https://goutetmeuniere.ch/reminders', {
				method: 'POST',
				// Origin: SvelteKit refuses POSTs that don't come from the site itself.
				headers: { 'x-reminder-token': token, origin: 'https://goutetmeuniere.ch' }
			});
			const response = await app.fetch(request, env, ctx);
			if (!response.ok) throw new Error(`Reminders failed: ${response.status}`);
			console.log('Reminders', await response.text());
		} finally {
			delete globalThis.reminderToken;
		}
	}
};
