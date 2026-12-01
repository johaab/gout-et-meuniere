<script lang="ts">
	import { enhance } from '$app/forms';
	import Icon from './Icon.svelte';

	// Trash icon that opens a confirmation dialog, then posts `id` to `action`.
	let { action, id, label }: { action: string; id: number; label: string } = $props();
	let dialog: HTMLDialogElement;
</script>

<button
	class="icon-button danger-hover"
	aria-label="Supprimer {label}"
	onclick={() => dialog.showModal()}
>
	<Icon name="trash" />
</button>

<dialog bind:this={dialog} aria-labelledby="confirm-{id}">
	<p id="confirm-{id}">Supprimer <strong>{label}</strong> ?</p>
	<p class="hint">Cette action est définitive.</p>
	<form
		method="POST"
		{action}
		use:enhance={() =>
			({ update }) => {
				dialog.close();
				return update();
			}}
	>
		<input type="hidden" name="id" value={id} />
		<div class="actions">
			<button class="danger">Supprimer</button>
			<button class="secondary" type="button" onclick={() => dialog.close()}>Annuler</button>
		</div>
	</form>
</dialog>

<style>
	dialog {
		border: 1px solid var(--line);
		border-radius: var(--radius);
		padding: var(--space-4);
		max-width: min(24rem, 90vw);
		white-space: normal;
		display: none;
	}
	dialog[open] {
		display: grid;
		gap: var(--space-2);
	}
	dialog::backdrop {
		background: #0004;
	}
	form {
		margin-top: var(--space-3);
	}
</style>
