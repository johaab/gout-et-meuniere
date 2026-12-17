<script lang="ts">
	import RatingPage from '#lib/components/RatingPage.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let blocked = $derived(
		data.visit.canRate
			? undefined
			: data.visit.status === 'open'
				? 'Seuls les participants à la visite peuvent donner leur avis. Contactez un admin si vous pensez qu’il s’agit d’une erreur.'
				: 'Cette visite n’est pas ouverte aux avis.'
	);
</script>

<RatingPage
	restaurant={data.visit.restaurant}
	date={data.visit.date}
	price={data.visit.price}
	{blocked}
	values={form?.values ?? data.values}
	errors={form?.errors}
	destinyAnswers={data.destinyAnswers}
	friesApply={data.visit.friesApply}
>
	{#snippet notice()}
		{#if form?.error}<p class="alert" role="alert">{form.error}</p>{/if}
	{/snippet}
</RatingPage>
