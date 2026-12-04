import { fail } from '@sveltejs/kit';
import { restaurantsCrumb } from '#lib/crumbs.js';
import { db } from '#lib/server/db/index.js';
import { restaurantSuggestion } from '#lib/server/db/schema.js';
import {
	alreadyKnown,
	deleteExpiredSuggestions,
	MAX_PENDING,
	pendingSuggestions
} from '#lib/server/suggestions.js';
import { turnstileSitekey, verifyTurnstile } from '#lib/server/turnstile.js';
import { fieldErrors, formValues, suggestionSchema } from '#lib/server/validation.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => ({
	crumbs: [restaurantsCrumb, { href: '/restaurants/suggest', label: 'Suggérer un restaurant' }],
	description:
		'Tu connais un restaurant qui sert des filets de perche à midi autour de Lausanne\u00a0? Dis-le-nous.',
	sitekey: turnstileSitekey()
});

export const actions: Actions = {
	// Public: protected by the hidden trap field, Turnstile, a cap on pending suggestions,
	// and a rate limit at Cloudflare's edge (infra/suggestions.tf).
	default: async ({ request, getClientAddress }) => {
		const data = await request.formData();
		if (data.get('company')) return { sent: true }; // trap field: only bots fill it

		const values = formValues(data) as Record<string, string>;
		const parsed = suggestionSchema.safeParse(values);
		if (!parsed.success) return fail(400, { values, errors: fieldErrors(parsed.error) });

		if (!(await verifyTurnstile(values['cf-turnstile-response'] ?? null, getClientAddress()))) {
			return fail(400, { values, error: 'La vérification anti-robot a échoué. Réessaie.' });
		}

		if (await alreadyKnown(parsed.data.name, parsed.data.address)) {
			return fail(409, {
				values,
				error: 'Ce restaurant est déjà dans notre liste ou déjà suggéré. Merci quand même !'
			});
		}

		await deleteExpiredSuggestions();
		if ((await pendingSuggestions()) >= MAX_PENDING) {
			return fail(503, {
				values,
				error: 'Nous avons déjà beaucoup de suggestions à traiter. Réessaie dans quelques jours.'
			});
		}

		await db.insert(restaurantSuggestion).values(parsed.data);
		return { sent: true };
	}
};
