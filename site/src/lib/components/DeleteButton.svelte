<script lang="ts">
	import ConfirmIconButton from './ConfirmIconButton.svelte';

	let { action, id, label, text }: { action: string; id: number; label: string; text?: string } =
		$props();
</script>

<ConfirmIconButton
	icon="trash"
	{action}
	fields={{ id }}
	label="Supprimer {label}"
	question="Supprimer {label} ?"
	detail="Cette action est définitive."
	confirmLabel="Supprimer"
	danger
	{text}
/>
