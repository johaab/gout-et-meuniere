import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema.js';

type Db = ReturnType<typeof drizzle<typeof schema>>;
let instance: Db | undefined;

// Created on first use: `env` only exists inside the Worker, not while SvelteKit
// imports this module during the build.
export const db = new Proxy({} as Db, {
	get: (_, key) => Reflect.get((instance ??= drizzle(env.DB, { schema })), key)
});
