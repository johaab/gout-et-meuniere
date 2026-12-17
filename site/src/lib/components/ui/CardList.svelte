<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import EmptyState from './EmptyState.svelte';

	// A responsive grid of cards, or a message when there are none.
	let {
		items,
		key,
		empty,
		card
	}: {
		items: T[];
		key: (item: T) => string | number;
		empty?: string;
		card: Snippet<[T]>;
	} = $props();
</script>

{#if items.length}
	<ul class="cards">
		{#each items as item (key(item))}
			<li>{@render card(item)}</li>
		{/each}
	</ul>
{:else if empty}
	<EmptyState>{empty}</EmptyState>
{/if}
