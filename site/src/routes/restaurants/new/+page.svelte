<script lang="ts">
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import RestaurantForm from '#lib/components/RestaurantForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<PageHeader title="Nouveau restaurant" />
	<RestaurantForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		submitLabel="Ajouter le restaurant"
	/>
</main>
