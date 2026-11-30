<script lang="ts">
	import VisitForm from '#lib/components/VisitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<a class="back" href="/visits">← Visites</a>
		<h1>Nouvelle visite</h1>
		<p class="hint">
			Elle sera créée en brouillon ; ouvre-la ensuite pour que chacun puisse la critiquer.
		</p>
	</header>
	<VisitForm
		restaurants={data.restaurants}
		values={form?.values ?? { date: data.today }}
		errors={form?.errors}
		submitLabel="Créer la visite"
	/>
</main>
