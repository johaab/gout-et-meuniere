<script lang="ts">
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import VisitForm from '#lib/components/VisitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<PageHeader title="Modifier la visite" />
	<VisitForm
		restaurants={data.restaurants}
		members={data.members}
		values={form?.values ?? data.values}
		errors={form?.errors}
		submitLabel="Enregistrer"
	/>
</main>
