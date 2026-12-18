<script lang="ts">
	import RatingPage from '#lib/components/RatingPage.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let blocked = $derived(
		data.visit.canRate
			? undefined
			: data.visit.status === 'open'
				? 'Seuls les participants à cette visite peuvent donner leur avis. Si tu en étais, écris à un admin.'
				: 'Cette visite n’est pas ouverte aux avis.'
	);
</script>

<RatingPage
	restaurant={data.visit.restaurant}
	date={data.visit.date}
	price={data.visit.price}
	origin={data.visit.origin}
	{blocked}
	values={form?.values ?? data.values}
	errors={form?.errors}
	destinyAnswers={data.destinyAnswers}
	friesApply={data.visit.friesApply}
>
	{#snippet notice()}
		{#if form?.error}<Alert>{form.error}</Alert>{/if}
	{/snippet}
</RatingPage>
