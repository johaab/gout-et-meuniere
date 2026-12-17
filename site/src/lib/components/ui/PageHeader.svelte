<script lang="ts">
	import type { Snippet } from 'svelte';

	// The page title (a link when href is given), its actions on wide screens (phones use the
	// action bar), then details.
	let {
		title,
		href,
		actions,
		children
	}: { title: string; href?: string; actions?: Snippet; children?: Snippet } = $props();
</script>

{#snippet heading()}
	<h1>
		{#if href}<a class="title-link" {href}>{title}</a>{:else}{title}{/if}
	</h1>
{/snippet}

<header class="page-header">
	{#if actions}
		<div class="title-row">
			{@render heading()}
			<div class="icon-actions wide-only">{@render actions()}</div>
		</div>
	{:else}
		{@render heading()}
	{/if}
	{@render children?.()}
</header>

<style>
	.title-link {
		color: inherit;
		text-decoration: none;
	}
	.title-link:hover {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.15em;
	}
</style>
