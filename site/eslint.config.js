import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	{ languageOptions: { globals: { ...globals.browser, ...globals.node } } },
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: { parserOptions: { parser: ts.parser, extraFileExtensions: ['.svelte'] } }
	},
	{
		rules: {
			// Internal links in this app don't need SvelteKit's resolve() helper.
			'svelte/no-navigation-without-resolve': 'off',
			// French typography: non-breaking spaces before ? ! : and inside « ».
			'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true }]
		}
	},
	// Same, in Svelte markup text (must come after the rule above).
	{ files: ['**/*.svelte'], rules: { 'no-irregular-whitespace': 'off' } },
	{ ignores: ['.svelte-kit/', '.wrangler/', 'drizzle/', 'worker-configuration.d.ts'] }
);
