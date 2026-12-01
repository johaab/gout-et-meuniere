<script lang="ts">
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate, scoreLabels, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let r = $derived(data.review);
	let label = $derived(`la critique de ${r.author}`);
</script>

<main class="page narrow">
	<header class="page-header">
		<div class="title-row">
			<h1>Critique de {r.author}</h1>
			<div class="icon-actions">
				{#if r.editable}<EditLink href="/visits/{r.visit.id}/review" {label} />{/if}
				<DeleteButton action="?/delete" id={r.id} {label} />
			</div>
		</div>
		<p>
			<a href="/visits/{r.visit.id}">{r.visit.restaurant}</a> · {formatDate(r.visit.date)}
		</p>
	</header>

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

	{#if r.comment}
		<section>
			<h2>Commentaire</h2>
			<p class="card">{r.comment}</p>
		</section>
	{/if}
</main>

<style>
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
