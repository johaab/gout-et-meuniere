<script lang="ts">
	import Icon from './Icon.svelte';

	let { href, label, text }: { href: string; label: string; text?: string } = $props();
</script>

<a class="icon-button" {href} aria-label="Modifier {label}" title="Modifier"
	><Icon name="edit" />{#if text}<span>{text}</span>{/if}</a
>
