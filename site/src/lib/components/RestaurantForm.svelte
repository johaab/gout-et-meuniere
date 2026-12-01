<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from './ActionBar.svelte';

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
	<label>
		Nom
		<input
			name="name"
			value={values.name ?? ''}
			minlength="2"
			maxlength="100"
			required
			aria-invalid={errors.name ? 'true' : undefined}
			aria-describedby={errors.name ? `${formId}-name` : undefined}
		/>
		{#if errors.name}<span id="{formId}-name" class="error">{errors.name}</span>{/if}
	</label>
	<label>
		Adresse
		<input
			name="address"
			value={values.address ?? ''}
			maxlength="200"
			placeholder="Rue, numéro, NPA localité"
			aria-invalid={errors.address ? 'true' : undefined}
			aria-describedby={errors.address ? `${formId}-address` : undefined}
		/>
		{#if errors.address}<span id="{formId}-address" class="error">{errors.address}</span>{/if}
	</label>
	<label>
		Site web
		<input
			name="website"
			inputmode="url"
			value={values.website ?? ''}
			placeholder="www.exemple.ch"
			aria-invalid={errors.website ? 'true' : undefined}
			aria-describedby={errors.website ? `${formId}-website` : undefined}
		/>
		{#if errors.website}<span id="{formId}-website" class="error">{errors.website}</span>{/if}
	</label>
	<button class="wide-only">{submitLabel}</button>
</form>

<ActionBar><button form={formId}>{submitLabel}</button></ActionBar>
