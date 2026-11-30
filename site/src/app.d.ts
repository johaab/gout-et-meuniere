// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Critic } from '#lib/server/critic.js';

declare global {
	namespace Cloudflare {
		interface Env {
			ADMIN_EMAILS?: string; // Worker secret, set on deploy
		}
	}

	namespace App {
		interface PageData {
			crumbs?: import('#lib/crumbs.js').Crumb[];
		}
		interface Locals {
			critic: Critic | null; // set on protected routes only
			isAdmin: boolean;
		}
	}
}

export {};
