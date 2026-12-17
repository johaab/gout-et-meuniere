<script lang="ts">
	import type { SubmitFunction } from '$app/forms';
	import RatingPage from '#lib/components/RatingPage.svelte';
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
			<p class="alert" role="alert">{form.error}</p>
		{:else if form && 'saved' in form}
			<div class="card thanks" role="status">
				<p>
					Merci {data.guest}&nbsp;! Ton avis est enregistré. Tu peux le modifier avec ce même lien
					jusqu’à la fermeture de la visite.
				</p>
				<a class="button secondary" href="/">Découvrir Goût&amp;Meunière</a>
			</div>
		{/if}
	{/snippet}
</RatingPage>

<style>
	.thanks {
		gap: var(--space-3);
	}
</style>
