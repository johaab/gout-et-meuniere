<script lang="ts">
	// "3 visites" under a list, hidden when empty.
	let { count, one, many }: { count: number; one: string; many: string } = $props();
</script>

{#if count > 0}
	<p class="hint">{count} {count === 1 ? one : many}</p>
{/if}
