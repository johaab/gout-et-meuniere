<script lang="ts">
	import ConfirmIconButton from './ConfirmIconButton.svelte';

	let { action, label, text }: { action: string; label: string; text?: string } = $props();
</script>

<ConfirmIconButton
	icon="trash"
	{action}
	label="Supprimer {label}"
	question="Supprimer {label} ?"
	detail="Cette action est définitive."
	confirmLabel="Supprimer"
	danger
	{text}
/>
