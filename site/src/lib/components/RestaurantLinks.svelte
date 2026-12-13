<script lang="ts">
	import Icon from './Icon.svelte';
	import { mapsUrl } from '#lib/labels.js';

	// Google Maps pin and website globe, opening in a new tab.
	let { name, address, website }: { name: string; address: string | null; website: string | null } =
		$props();
</script>

{#if address}
	<a
		class="icon-button"
		href={mapsUrl(name, address)}
		target="_blank"
		rel="noopener noreferrer"
		aria-label="Voir {name} sur Google Maps"
		title="Google Maps"
	>
		<Icon name="pin" />
	</a>
{/if}
{#if website}
	<a
		class="icon-button"
		href={website}
		target="_blank"
		rel="noopener noreferrer"
		aria-label="Site web de {name}"
		title="Site web"
	>
		<Icon name="globe" />
	</a>
{/if}
