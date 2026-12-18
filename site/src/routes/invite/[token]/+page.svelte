<script lang="ts">
	import type { SubmitFunction } from '$app/forms';
	import RatingPage from '#lib/components/RatingPage.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// Keep the answers, then show the thanks at the top.
	const submit: SubmitFunction =
		() =>
		async ({ result, update }) => {
			await update({ reset: false });
			if (result.type === 'success') {
				const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
				scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
			}
		};
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<RatingPage
	restaurant={data.visit.restaurant}
	date={data.visit.date}
	price={data.visit.price}
	origin={data.visit.origin}
	guest={data.guest}
	blocked={data.visit.open ? undefined : 'Cette visite n’est pas ouverte aux avis.'}
	values={form && 'values' in form ? form.values : data.values}
	errors={form && 'errors' in form ? form.errors : undefined}
	destinyAnswers={data.destinyAnswers}
	friesApply={data.visit.friesApply}
	{submit}
>
	{#snippet notice()}
		{#if form && 'error' in form}
			<Alert>{form.error}</Alert>
		{:else if form && 'saved' in form}
			<Card class="thanks" role="status">
				<p>
					Merci {data.guest}&nbsp;! Ton avis est enregistré. Tu peux le modifier avec ce même lien
					jusqu’à la fermeture de la visite.
				</p>
				<Button variant="secondary" href="/">Découvrir Goût&amp;Meunière</Button>
			</Card>
		{/if}
	{/snippet}
</RatingPage>

<style>
	:global(.card.thanks) {
		gap: var(--space-3);
	}
</style>
