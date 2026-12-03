<script lang="ts">
	// "Rue du Simplon 7, 1006 Lausanne" → street, then postcode and city on their own line.
	let { address, muted = false }: { address: string; muted?: boolean } = $props();

	let lines = $derived(address.split(/,\s*(?=\d{4}\s)/));
</script>

<address class={[muted && 'hint']}>
	{#each lines as line, i (i)}<span>{line}</span>{/each}
</address>

<style>
	address {
		display: grid;
		font-style: normal;
	}
</style>
