// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Critic } from '#lib/server/critic.js';

declare global {
	namespace App {
		interface Locals {
			critic: Critic | null; // set on protected routes only
		}
	}
}

export {};
