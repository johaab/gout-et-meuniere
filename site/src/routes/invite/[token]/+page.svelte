<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import RatingFields from '#lib/components/RatingFields.svelte';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<main class="page narrow">
	<header class="page-header">
		<h1>Ton avis, {data.guest}</h1>
		<p class="meta">
			<strong>{data.visit.restaurant}</strong>
			<span class="sep" aria-hidden="true">·</span>
			<span>{formatDate(data.visit.date)}</span>
		</p>
		<p class="hint">Tu es invité à donner ton avis sur ce repas.</p>
	</header>

	{#if !data.visit.open}
		<p class="alert" role="alert">Cette visite n’est pas ouverte aux avis.</p>
	{:else}
		{#if form && 'saved' in form}
			<p class="card" role="status">
				Merci&nbsp;! Ton avis est enregistré. Tu peux le modifier avec ce même lien jusqu’à la
				fermeture de la visite.
			</p>
		{/if}
		<form
			id="rating-form"
			method="POST"
			class="stack"
			use:enhance={() =>
				async ({ result, update }) => {
					await update({ reset: false });
					if (result.type === 'success') scrollTo({ top: 0, behavior: 'smooth' }); // show the thanks
				}}
		>
			<RatingFields
				values={form && 'values' in form ? form.values : data.values}
				errors={form && 'errors' in form ? form.errors : undefined}
				destinyAnswers={data.destinyAnswers}
				friesApply={data.visit.friesApply}
			/>
			<button class="wide-only">Enregistrer mon avis</button>
		</form>
		<ActionBar><button form="rating-form">Enregistrer mon avis</button></ActionBar>
	{/if}
</main>
