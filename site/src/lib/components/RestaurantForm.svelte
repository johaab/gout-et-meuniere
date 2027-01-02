<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from './ActionBar.svelte';
	import Button from './ui/Button.svelte';
	import Field from './ui/Field.svelte';

	let {
		values = {},
		errors = {},
		submitLabel
	}: {
		values?: Record<string, string | null | undefined>;
		errors?: Record<string, string>;
		submitLabel: string;
	} = $props();
	const formId = $props.id();
</script>

<form id={formId} method="POST" class="stack" use:enhance>
	<Field label="Nom" error={errors.name}>
		{#snippet children(a)}
			<input name="name" value={values.name ?? ''} minlength="2" maxlength="100" required {...a} />
		{/snippet}
	</Field>
	<Field label="Adresse" error={errors.address}>
		{#snippet children(a)}
			<input
				name="address"
				value={values.address ?? ''}
				maxlength="200"
				placeholder="Rue, numéro, NPA localité"
				required
				{...a}
			/>
		{/snippet}
	</Field>
	<Field label="Site web" error={errors.website}>
		{#snippet children(a)}
			<input
				name="website"
				inputmode="url"
				value={values.website ?? ''}
				placeholder="www.exemple.ch"
				{...a}
			/>
		{/snippet}
	</Field>
	<Button class="wide-only">{submitLabel}</Button>
</form>

<ActionBar><Button form={formId}>{submitLabel}</Button></ActionBar>
