import { error } from '@sveltejs/kit';
import { dev } from '$app/env';
import type { PageServerLoad } from './$types';

// Dev-only gallery of the shared components.
export const load: PageServerLoad = () => {
	if (!dev) error(404, 'Not found');
};
