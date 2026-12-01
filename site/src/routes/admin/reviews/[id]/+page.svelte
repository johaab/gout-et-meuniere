<script lang="ts">
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate, scoreLabels, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let r = $derived(data.review);
	let label = $derived(`l’avis de ${r.author}`);
</script>

<main class="page narrow">
	<header class="page-header">
		<div class="title-row">
			<h1>Avis de {r.author}</h1>
			<div class="icon-actions">
				{#if r.editable}<EditLink href="/visits/{r.visit.id}/review" {label} />{/if}
				<DeleteButton action="?/delete" id={r.id} {label} />
			</div>
		</div>
		<p class="meta">
			<a href="/visits/{r.visit.id}">{r.visit.restaurant}</a>
			<span class="sep" aria-hidden="true">·</span>
			<span>{formatDate(r.visit.date)}</span>
		</p>
	</header>

	<section>
		<h2>Les notes</h2>
		<dl class="card">
			{#each Object.entries(r.scores) as [key, score] (key)}
				{#if score !== null}
					<dt>{scoreLabels[key as keyof typeof scoreLabels].label}</dt>
					<dd>{score} sur 5</dd>
				{/if}
			{/each}
			<dt>Filets dans l’assiette</dt>
			<dd>{r.filletCount ?? 'Non renseigné'}</dd>
			<dt>Y retourner</dt>
			<dd>{wouldReturnLabels[r.wouldReturn]}</dd>
			<dt>Destinée</dt>
			<dd>{r.destiny ?? 'Non renseignée'}</dd>
		</dl>
	</section>

	{#if r.comment}
		<section>
			<h2>Commentaire</h2>
			<p class="card">{r.comment}</p>
		</section>
	{/if}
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
	dl {
		grid-template-columns: max-content 1fr;
		gap: var(--space-2) var(--space-3);
		margin: 0;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
</style>
