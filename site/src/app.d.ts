// See https://svelte.dev/docs/kit/types#app.d.ts
import type { Member } from '#lib/server/member.js';

declare global {
	namespace Cloudflare {
		interface Env {
			ADMIN_EMAILS?: string; // Worker secrets, set on deploy
			MEMBER_EMAILS?: string;
			TURNSTILE_SECRET?: string;
			SMTP_USER?: string; // mailbox sending the reminders as no-reply@
			SMTP_PASSWORD?: string;
		}
	}

	namespace App {
		interface PageData {
			crumbs?: import('#lib/crumbs.js').Crumb[];
			description?: string; // public pages: shown by search engines and link previews
		}
		interface Locals {
			member: Member | null; // set on protected routes only
			isAdmin: boolean;
			loggedIn: boolean; // a valid login, also known on public pages
			email: string | null; // the login's email when loggedIn
		}
	}
}

export {};
