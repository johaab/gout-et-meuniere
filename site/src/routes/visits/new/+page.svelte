<script lang="ts">
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import VisitForm from '#lib/components/VisitForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<PageHeader title="Nouvelle visite" />
	<VisitForm
		restaurants={data.restaurants}
		members={data.members}
		values={form?.values ?? { date: data.today, restaurantId: data.restaurantId }}
		errors={form?.errors}
		submitLabel="Créer la visite"
	/>
</main>
