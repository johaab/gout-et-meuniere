import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Unit tests for pure logic, run in Node (no Worker, no database).
export default defineConfig({
	resolve: {
		alias: {
			'cloudflare:workers': fileURLToPath(
				new URL('./src/test/cloudflare-workers.ts', import.meta.url)
			)
		}
	},
	test: { include: ['src/**/*.test.ts'] }
});
