<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
	let values = $derived<Record<string, string>>(form?.values ?? {});
	let errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Nouveau restaurant</h1>
	</header>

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
		<button>Ajouter le restaurant</button>
	</form>
</main>
