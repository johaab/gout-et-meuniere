<script lang="ts">
	import { enhance } from '$app/forms';

	let {
		values = {},
		errors = {},
		submitLabel
	}: {
		values?: Record<string, string | null | undefined>;
		errors?: Record<string, string>;
		submitLabel: string;
	} = $props();
</script>

<form method="POST" class="stack" use:enhance>
	<label>
		Nom
		<input name="name" value={values.name ?? ''} minlength="2" maxlength="100" required />
		{#if errors.name}<span class="error">{errors.name}</span>{/if}
	</label>
	<label>
		Adresse
		<input
			name="address"
			value={values.address ?? ''}
			maxlength="200"
			placeholder="Rue, numéro, NPA localité"
		/>
		{#if errors.address}<span class="error">{errors.address}</span>{/if}
	</label>
	<label>
		Site web
		<input
			name="website"
			inputmode="url"
			value={values.website ?? ''}
			placeholder="www.exemple.ch"
		/>
		{#if errors.website}<span class="error">{errors.website}</span>{/if}
	</label>
	<button>{submitLabel}</button>
</form>
