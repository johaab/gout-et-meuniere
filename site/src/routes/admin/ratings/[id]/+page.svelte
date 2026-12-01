<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import RatingFields from '#lib/components/RatingFields.svelte';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let r = $derived(data.rating);
	let label = $derived(`l’avis de ${r.author}`);
</script>

{#snippet pageActions(bar: boolean)}
	{#if r.editable}<EditLink
			href="/visits/{r.visit.id}/rating"
			{label}
			text={bar ? 'Modifier' : undefined}
		/>{/if}
	<DeleteButton action="?/delete" id={r.id} {label} text={bar ? 'Supprimer' : undefined} />
{/snippet}

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>Avis de {r.author}</h1>
			<div class="icon-actions wide-only">{@render pageActions(false)}</div>
		</div>
		<p class="meta">
			<a href="/visits/{r.visit.id}">{r.visit.restaurant}</a>
			<span class="sep" aria-hidden="true">·</span>
			<span>{formatDate(r.visit.date)}</span>
		</p>
	</header>

	<RatingFields
		values={r.values}
		destinyAnswers={data.destinyAnswers}
		friesApply={r.friesApply}
		readonly
	/>
	<ActionBar>{@render pageActions(true)}</ActionBar>
</main>

<style>
	.meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-2);
	}
	/* Phones: restaurant and date on their own lines. */
	@media (max-width: 47.99rem) {
		.meta {
			display: grid;
		}
		.sep {
			display: none;
		}
	}
</style>
