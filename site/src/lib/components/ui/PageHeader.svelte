<script lang="ts">
	import type { Snippet } from 'svelte';

	// The page title, its actions on wide screens (phones use the action bar), then details.
	let { title, actions, children }: { title: string; actions?: Snippet; children?: Snippet } =
		$props();
</script>

<header class="page-header">
	{#if actions}
		<div class="title-row">
			<h1>{title}</h1>
			<div class="icon-actions wide-only">{@render actions()}</div>
		</div>
	{:else}
		<h1>{title}</h1>
	{/if}
	{@render children?.()}
</header>
