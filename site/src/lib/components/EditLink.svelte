<script lang="ts">
	import Icon from './Icon.svelte';

	let { href, label }: { href: string; label: string } = $props();
</script>

<a class="icon-button" {href} aria-label="Modifier {label}"><Icon name="edit" /></a>
