<script lang="ts">
	import ListCount from '#lib/components/ListCount.svelte';
	import RestaurantLinks from '#lib/components/RestaurantLinks.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let r = $derived(data.restaurant);
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{r.name}</h1>
			{#if data.editable}<div class="icon-actions wide-only">
					<EditLink href="/restaurants/{r.id}/edit" label={r.name} />
					{#if data.deletable}
						<DeleteButton action="?/delete" label={r.name} />
					{/if}
				</div>{/if}
		</div>
		<!-- Information: plain address, then links to Maps and the website. -->
		<div class="place">
			<span>{r.address ?? 'Adresse non renseignée'}</span>
			<RestaurantLinks name={r.name} address={r.address} website={r.website} />
		</div>
	</header>
	{#if form?.error}<p class="alert" role="alert">{form.error}</p>{/if}

	{#if data.editable}
		<section>
			<h2>Visites</h2>
			{#if data.visits.length}
				<ul class="cards">
					{#each data.visits as v (v.id)}
						<li>
							<a class="card" href="/visits/{v.id}">
								<strong>{formatDate(v.date)}</strong>
								<span class="hint">{v.ratings} avis</span>
								<StatusBadge status={v.status} />
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="hint">Pas encore visité.</p>
			{/if}
			<ListCount count={data.visits.length} one="visite" many="visites" />
		</section>
	{/if}
	{#if data.editable}
		<ActionBar>
			<EditLink href="/restaurants/{r.id}/edit" label={r.name} text="Modifier" />
			{#if data.deletable}
				<DeleteButton action="?/delete" label={r.name} text="Supprimer" />
			{/if}
		</ActionBar>
	{/if}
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
