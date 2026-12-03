<script lang="ts">
	import RestaurantForm from '#lib/components/RestaurantForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Nouveau restaurant</h1>
	</header>
	<RestaurantForm
		values={form?.values ?? data.values}
		errors={form?.errors}
		submitLabel="Ajouter le restaurant"
	/>
</main>
