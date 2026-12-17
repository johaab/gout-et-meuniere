<script lang="ts">
	import type { Snippet } from 'svelte';

	// Phones only: page actions in a bar fixed at the bottom, within thumb reach.
	// quiet: a lone rare action (e.g. reopen) stays an icon, not a teal bar.
	let { children, quiet = false }: { children: Snippet; quiet?: boolean } = $props();
</script>

<div class="spacer" aria-hidden="true"></div>
<div class={['action-bar', quiet && 'quiet']}>{@render children()}</div>

<style>
	.spacer,
	.action-bar {
		display: none;
	}
	@media (max-width: 47.99rem) {
		.spacer {
			display: block;
			height: calc(4rem + env(safe-area-inset-bottom, 0px));
		}
		.action-bar {
			position: fixed;
			left: 0;
			right: 0;
			bottom: 0;
			z-index: 5;
			display: flex;
			align-items: center;
			justify-content: space-around;
			gap: var(--space-2);
			padding: var(--space-1) var(--space-3) calc(var(--space-1) + env(safe-area-inset-bottom, 0px));
			background: var(--surface);
			border-top: 1px solid var(--line);
		}
		.action-bar :global(form) {
			display: contents;
		}
		/* Several actions: icon above its label. :where() keeps these rules weak so the
		   single-action variant below wins without !important. */
		.action-bar :global(:where(.icon-button)) {
			width: auto;
			height: auto;
			min-width: var(--tap);
			padding: var(--space-1) var(--space-3);
			display: grid;
			justify-items: center;
			gap: 2px;
			font-size: var(--text-sm);
			font-weight: 600; /* same for links and buttons */
		}
		.action-bar :global(:where(.button, button:not(.icon-button))) {
			flex: 1;
			justify-content: center;
		}

		/* A single action (dialogs don't count): the whole bar is that action, in teal. */
		.action-bar:not(.quiet, :has(> :not(dialog) ~ :not(dialog))) {
			padding: 0 0 env(safe-area-inset-bottom, 0px);
			background: var(--accent);
			border-top: 0;
		}
		.action-bar:not(.quiet, :has(> :not(dialog) ~ :not(dialog))) > :global(:not(dialog)) {
			flex: 1;
			display: flex;
			align-items: center;
			justify-content: center;
			gap: var(--space-2);
			min-height: 3.5rem;
			width: 100%;
			margin: 0;
			padding: 0 var(--space-3);
			border: 0;
			border-radius: 0;
			background: var(--accent);
			color: var(--accent-ink);
			font-size: var(--text-base);
			font-weight: 600;
		}
	}
</style>
