<script lang="ts">
	import { enhance } from '$app/forms';
	import type { ComponentProps } from 'svelte';
	import Icon from './Icon.svelte';
	import Button from './ui/Button.svelte';
	import IconButton from './ui/IconButton.svelte';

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
		icon: ComponentProps<typeof Icon>['name'];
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

<IconButton {icon} {label} {text} {danger} onclick={() => dialog.showModal()} />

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
			<Button variant={danger ? 'danger' : 'primary'}>{confirmLabel}</Button>
			<Button variant="secondary" type="button" onclick={() => dialog.close()}>Annuler</Button>
		</div>
	</form>
</dialog>

<style>
	form {
		margin-top: var(--space-3);
	}
</style>
