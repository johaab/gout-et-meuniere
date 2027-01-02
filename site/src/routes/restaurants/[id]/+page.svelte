<script lang="ts">
	import Address from '#lib/components/Address.svelte';
	import ListCount from '#lib/components/ListCount.svelte';
	import RestaurantLinks from '#lib/components/RestaurantLinks.svelte';
	import VisitCard from '#lib/components/VisitCard.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { restaurantTodoLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let r = $derived(data.restaurant);
</script>

<main class="page">
	<PageHeader title={r.name}>
		{#snippet actions()}
			<EditLink href="/restaurants/{r.id}/edit" label={r.name} />
			{#if data.deletable}
				<DeleteButton action="?/delete" label={r.name} />
			{/if}
		{/snippet}
		<!-- Information: plain address, then links to Maps and the website. -->
		<div class="place">
			{#if r.address}<Address address={r.address} />{:else}<span>Adresse non renseignée</span>{/if}
			<div class="icon-actions">
				<RestaurantLinks name={r.name} address={r.address} website={r.website} />
			</div>
		</div>
	</PageHeader>
	<div class="actions wide-only">
		<Button href="/visits/new?restaurant={r.id}">Organiser une visite ici</Button>
	</div>
	{#if data.todo}
		<Alert>
			{restaurantTodoLabels[data.todo]}.
			<a class="fix" href="/restaurants/{r.id}/edit">Modifier l’adresse</a>
		</Alert>
	{/if}
	{#if form?.error}<Alert>{form.error}</Alert>{/if}

	<section>
		<h2>Visites</h2>
		<CardList items={data.visits} key={(v) => v.id} empty="Pas encore visité.">
			{#snippet card(v)}
				<VisitCard {v} />
			{/snippet}
		</CardList>
		<ListCount count={data.visits.length} one="visite" many="visites" />
	</section>
	<ActionBar>
		<EditLink href="/restaurants/{r.id}/edit" label={r.name} text="Modifier" />
		{#if data.deletable}
			<DeleteButton action="?/delete" label={r.name} text="Supprimer" />
		{/if}
		<IconButton
			icon="plus"
			href="/visits/new?restaurant={r.id}"
			label="Organiser une visite ici"
			text="Nouvelle visite"
		/>
	</ActionBar>
</main>

<style>
	.fix {
		color: inherit;
		font-weight: 600;
		text-decoration: underline;
	}
	/* Address left, icons level with its first line. */
	.place {
		display: flex;
		align-items: flex-start;
		gap: var(--space-2);
	}
	.place .icon-actions {
		margin-top: calc((1lh - var(--tap)) / 2);
	}
</style>
