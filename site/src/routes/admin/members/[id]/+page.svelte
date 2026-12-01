<script lang="ts">
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate, statusLabels, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{data.member.name}</h1>
			<div class="icon-actions">
				<EditLink href="/admin/members/{data.member.id}/edit" label={data.member.name} />
				{#if data.deletable}
					<DeleteButton action="?/delete" id={data.member.id} label={data.member.name} />
				{/if}
			</div>
		</div>
		<p class="hint">{data.member.email}</p>
		<p class="hint">Inscrit le {formatDate(data.member.since)}</p>
	</header>

	<section>
		<h2>Avis ({data.reviews.length})</h2>
		{#if data.reviews.length}
			<ul class="cards">
				{#each data.reviews as r (r.visitId)}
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
</main>

<style>
	.comment {
		font-style: italic;
	}
</style>
