<script lang="ts">
	import VisitForm from '#lib/components/VisitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Modifier la visite</h1>
	</header>
	<VisitForm
		restaurants={data.restaurants}
		members={data.members}
		values={form?.values ?? data.values}
		errors={form?.errors}
		submitLabel="Enregistrer"
	/>
</main>
