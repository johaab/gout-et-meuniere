import { defineConfig } from 'drizzle-kit';

// Only generates SQL migrations; Wrangler applies them (local and remote).
export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle',
	dialect: 'sqlite',
	strict: true
});
