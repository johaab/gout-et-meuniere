<script lang="ts">
	import IconButton from './ui/IconButton.svelte';
	import { mapsUrl } from '#lib/labels.js';

	// Google Maps pin and website globe, opening in a new tab.
	let { name, address, website }: { name: string; address: string | null; website: string | null } =
		$props();
</script>

{#if address}
	<IconButton
		icon="pin"
		href={mapsUrl(name, address)}
		target="_blank"
		rel="noopener noreferrer"
		label="Voir {name} sur Google Maps"
		title="Google Maps"
	/>
{/if}
{#if website}
	<IconButton
		icon="globe"
		href={website}
		target="_blank"
		rel="noopener noreferrer"
		label="Site web de {name}"
		title="Site web"
	/>
{/if}
