<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import Gauges from '#lib/components/Gauges.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Facts from '#lib/components/ui/Facts.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { formatDate, formatScore, scoreWords } from '#lib/labels.js';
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
	<DeleteButton action="?/delete" {label} text={bar ? 'Supprimer' : undefined} />
{/snippet}

<main class="page lean">
	<PageHeader title="Avis de {r.author}">
		{#snippet actions()}{@render pageActions(false)}{/snippet}
		<Facts
			facts={[
				{ text: r.visit.restaurant, href: `/visits/${r.visit.id}` },
				{ text: formatDate(r.visit.date) }
			]}
		/>
	</PageHeader>

	<Card>
		<p class="overall">
			<strong>{formatScore(r.score)}</strong> sur 5 · {scoreWords[Math.round(r.score) - 1]}
		</p>
		<Gauges criteria={r.criteria} />
		<dl class="answers">
			<div>
				<dt>Filets dans l’assiette</dt>
				<dd>{r.fillets ?? 'Non renseigné'}</dd>
			</div>
			<div>
				<dt>Destinée</dt>
				<dd>{r.destiny ?? 'Non renseignée'}</dd>
			</div>
			{#if r.comment}
				<div>
					<dt>Commentaire</dt>
					<dd>{r.comment}</dd>
				</div>
			{/if}
		</dl>
	</Card>
	<ActionBar quiet={!r.editable}>{@render pageActions(true)}</ActionBar>
</main>

<style>
	.lean {
		max-width: 40rem;
	}
	.overall {
		color: var(--muted);
	}
	.overall strong {
		font-size: var(--text-2xl);
		line-height: 1;
		color: var(--ink);
	}
	.answers {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding-top: var(--space-3);
		border-top: 1px solid var(--line);
	}
	.answers dt {
		color: var(--muted);
		font-size: var(--text-sm);
	}
	.answers dd {
		margin: 0;
		white-space: pre-line; /* the comment's line breaks */
	}
</style>
