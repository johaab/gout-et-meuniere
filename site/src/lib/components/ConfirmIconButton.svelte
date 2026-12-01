<script lang="ts">
	import { enhance } from '$app/forms';
	import Icon from './Icon.svelte';

	// Icon button that asks for confirmation in a dialog, then posts `fields` to `action`.
	let {
		icon,
		action,
		fields = {},
		label,
		question,
		detail,
		confirmLabel,
		danger = false,
		text
	}: {
		icon: 'trash' | 'lock' | 'unlock';
		action: string;
		fields?: Record<string, string | number>;
		label: string;
		question: string;
		detail?: string;
		confirmLabel: string;
		danger?: boolean;
		text?: string; // visible label next to the icon (action bar)
	} = $props();

	const uid = $props.id();
	let dialog: HTMLDialogElement;
</script>

<button
	class={['icon-button', danger && 'danger-hover']}
	aria-label={label}
	title={label}
	onclick={() => dialog.showModal()}
>
	<Icon name={icon} />{#if text}<span>{text}</span>{/if}
</button>

<dialog bind:this={dialog} aria-labelledby="q-{uid}">
	<p id="q-{uid}">{question}</p>
	{#if detail}<p class="hint">{detail}</p>{/if}
	<form
		method="POST"
		{action}
		use:enhance={() =>
			({ update }) => {
				dialog.close();
				return update();
			}}
	>
		{#each Object.entries(fields) as [name, value] (name)}
			<input type="hidden" {name} {value} />
		{/each}
		<div class="actions">
			<button class={danger ? 'danger' : undefined}>{confirmLabel}</button>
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
		background: var(--backdrop);
	}
	form {
		margin-top: var(--space-3);
	}
</style>
