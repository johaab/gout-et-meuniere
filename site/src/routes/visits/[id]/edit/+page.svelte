<script lang="ts">
	import VisitForm from '#lib/components/VisitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page">
	<p><a href="/visits/{data.id}">← Retour à la visite</a></p>
	<h1>Modifier la visite</h1>
	<VisitForm
		restaurants={data.restaurants}
		values={form?.values ?? data.values}
		errors={form?.errors}
		submitLabel="Enregistrer"
	/>
</main>
