<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import RatingFields from '#lib/components/RatingFields.svelte';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<h1>Mon avis</h1>
		<p class="meta">
			<strong>{data.visit.restaurant}</strong>
			<span class="sep" aria-hidden="true">·</span>
			<span>{formatDate(data.visit.date)}</span>
		</p>
	</header>

	{#if !data.visit.canRate}
		<p class="alert" role="alert">
			{data.visit.status === 'open'
				? 'Seuls les participants à la visite peuvent donner leur avis. Contactez un admin si vous pensez qu’il s’agit d’une erreur.'
				: 'Cette visite n’est pas ouverte aux avis.'}
		</p>
	{:else}
		{#if form?.error}<p class="alert" role="alert">{form.error}</p>{/if}
		<form id="rating-form" method="POST" class="stack" use:enhance>
			<RatingFields
				values={form?.values ?? data.values}
				errors={form?.errors}
				destinyAnswers={data.destinyAnswers}
				friesApply={data.visit.friesApply}
			/>
			<button class="wide-only">Enregistrer mon avis</button>
		</form>
		<ActionBar><button form="rating-form">Enregistrer mon avis</button></ActionBar>
	{/if}
</main>
