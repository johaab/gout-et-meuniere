<script lang="ts">
	import BackLink from '#lib/components/BackLink.svelte';
	import VisitForm from '#lib/components/VisitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<BackLink href="/visits" />
		<h1>Nouvelle visite</h1>
	</header>
	<VisitForm
		restaurants={data.restaurants}
		values={form?.values ?? { date: data.today }}
		errors={form?.errors}
		submitLabel="Créer la visite"
	/>
</main>
