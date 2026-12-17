<script lang="ts">
	import IconButton from './ui/IconButton.svelte';

	let { href, label, text }: { href: string; label: string; text?: string } = $props();
</script>

<IconButton icon="edit" {href} label="Modifier {label}" title="Modifier" {text} />
