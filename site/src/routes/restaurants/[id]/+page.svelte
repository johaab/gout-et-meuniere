<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { formatDate, mapsUrl, statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let r = $derived(data.restaurant);
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{r.name}</h1>
			<div class="icon-actions wide-only">
				<EditLink href="/restaurants/{r.id}/edit" label={r.name} />
				{#if data.deletable}
					<DeleteButton action="?/delete" id={r.id} label={r.name} />
				{/if}
			</div>
		</div>
		<!-- Information: plain address, then links to Maps and the website. -->
		<div class="place">
			<span>{r.address ?? 'Adresse non renseignée'}</span>
			{#if r.address}
				<a
					class="icon-button"
					href={mapsUrl(r.name, r.address)}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Voir {r.name} sur Google Maps"
					title="Google Maps"><Icon name="pin" /></a
				>
			{/if}
			{#if r.website}
				<a
					class="icon-button"
					href={r.website}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Site web de {r.name}"
					title="Site web"><Icon name="globe" /></a
				>
			{/if}
		</div>
	</header>
	{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}

	<section>
		<h2>Visites ({data.visits.length})</h2>
		{#if data.visits.length}
			<ul class="cards">
				{#each data.visits as v (v.id)}
					<li>
						<a class="card" href="/visits/{v.id}">
							<strong>{formatDate(v.date)}</strong>
							<span class="hint">{v.ratings} avis</span>
							<span class={['badge', v.status === 'open' && 'accent']}>
								{statusLabels[v.status]}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Pas encore visité.</p>
		{/if}
	</section>
	<ActionBar>
		<EditLink href="/restaurants/{r.id}/edit" label={r.name} text="Modifier" />
		{#if data.deletable}
			<DeleteButton action="?/delete" id={r.id} label={r.name} text="Supprimer" />
		{/if}
	</ActionBar>
</main>

<style>
	.place {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--space-1);
	}
	.place span {
		margin-right: var(--space-1);
	}
</style>
