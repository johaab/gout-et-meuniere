<script lang="ts">
	import type { Snippet } from 'svelte';

	// Phones only: page actions in a bar fixed at the bottom, within thumb reach.
	let { children }: { children: Snippet } = $props();
</script>

<div class="spacer" aria-hidden="true"></div>
<div class="action-bar">{@render children()}</div>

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
		/* Icon above its label. */
		.action-bar :global(.icon-button) {
			width: auto;
			height: auto;
			min-width: var(--tap);
			padding: var(--space-1) var(--space-3);
			display: grid;
			justify-items: center;
			gap: 2px;
			font-size: var(--text-sm);
		}
		/* A main action (save, add…) stretches across the bar. */
		.action-bar :global(.button),
		.action-bar :global(button:not(.icon-button)) {
			flex: 1;
			justify-content: center;
		}
		.action-bar :global(form) {
			display: contents;
		}
	}
</style>
