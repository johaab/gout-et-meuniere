<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate, statusLabels, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#snippet pageActions(bar: boolean)}
	<EditLink
		href="/admin/members/{data.member.id}/edit"
		label={data.member.name}
		text={bar ? 'Modifier' : undefined}
	/>
	{#if data.deletable}
		<DeleteButton
			action="?/delete"
			id={data.member.id}
			label={data.member.name}
			text={bar ? 'Supprimer' : undefined}
		/>
	{/if}
{/snippet}

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{data.member.name}</h1>
			<div class="icon-actions wide-only">{@render pageActions(false)}</div>
		</div>
		<p class="hint">{data.member.email}</p>
		<p class="hint">Inscrit le {formatDate(data.member.since)}</p>
	</header>

	<section>
		<h2>Avis ({data.ratings.length})</h2>
		{#if data.ratings.length}
			<ul class="cards">
				{#each data.ratings as r (r.visitId)}
					<li>
						<a class="card" href="/visits/{r.visitId}">
							<strong>{r.restaurant}</strong>
							<span class="hint">{formatDate(r.date)}</span>
							<span>Filets {r.fish} sur 5 · Y retourner : {wouldReturnLabels[r.wouldReturn]}</span>
							{#if r.destiny}<span class="hint">{r.destiny}</span>{/if}
							{#if r.comment}<span class="comment">« {r.comment} »</span>{/if}
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Pas encore d’avis.</p>
		{/if}
	</section>

	<section>
		<h2>Visites et brouillons créés ({data.visits.length})</h2>
		{#if data.visits.length}
			<ul class="cards">
				{#each data.visits as v (v.id)}
					<li>
						<a class="card" href="/visits/{v.id}">
							<strong>{v.restaurant}</strong>
							<span class="hint">{formatDate(v.date)}</span>
							<span class={['badge', v.status === 'open' && 'accent']}>
								{statusLabels[v.status]}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Aucune visite créée.</p>
		{/if}
	</section>
	<ActionBar>{@render pageActions(true)}</ActionBar>
</main>

<style>
	.comment {
		font-style: italic;
	}
</style>
