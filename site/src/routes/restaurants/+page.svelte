<script lang="ts">
	import Address from '#lib/components/Address.svelte';
	import RestaurantLinks from '#lib/components/RestaurantLinks.svelte';
	import ListCount from '#lib/components/ListCount.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import RestaurantMap, { type MapRestaurant } from '#lib/components/RestaurantMap.svelte';
	import ViewSwitch from '#lib/components/ViewSwitch.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const located = $derived(
		data.restaurants.filter((r): r is typeof r & MapRestaurant => r.lat !== null && r.lng !== null)
	);
	const unlocated = $derived(data.restaurants.length - located.length);
</script>

<main class="page">
	<PageHeader title="Les restaurants">
		{#snippet actions()}
			{#if data.loggedIn}
				<Button href="/restaurants/new">Ajouter un restaurant</Button>
			{:else}
				<Button href="/restaurants/suggest">Suggérer un restaurant</Button>
			{/if}
		{/snippet}
	</PageHeader>

	<ViewSwitch
		label="Affichage"
		current={data.view}
		views={[
			{ id: 'list', label: 'Liste' },
			{ id: 'map', label: 'Carte' }
		]}
	/>

	{#if data.view === 'map'}
		<section>
			<RestaurantMap restaurants={located} linked={data.loggedIn} />
			{#if unlocated}
				<p class="hint">
					{unlocated === 1
						? '1 restaurant pas encore placé sur la carte'
						: `${unlocated} restaurants pas encore placés sur la carte`}
				</p>
			{/if}
		</section>
	{:else}
		<section>
			<CardList items={data.restaurants} key={(r) => r.id}>
				{#snippet card(r)}
					<Card class={data.loggedIn ? 'linked' : undefined}>
						{#if data.loggedIn}
							<!-- The whole tile opens the details, except the icons (their own links). -->
							<a class="stretched" href="/restaurants/{r.id}"><strong>{r.name}</strong></a>
						{:else}
							<strong>{r.name}</strong>
						{/if}
						<!-- Address left, links right, level with its last line. -->
						<div class="address-row">
							{#if r.address}<Address address={r.address} muted />{:else}<span></span>{/if}
							<div class="icon-actions">
								<RestaurantLinks name={r.name} address={r.address} website={r.website} />
							</div>
						</div>
						{#if r.visits !== null}
							<span class="hint">
								{r.visits ? `${r.visits} visite${r.visits === 1 ? '' : 's'}` : 'Pas encore visité'}
							</span>
						{/if}
					</Card>
				{/snippet}
			</CardList>
			<ListCount count={data.restaurants.length} one="restaurant" many="restaurants" />
		</section>
	{/if}
	{#if data.loggedIn}
		<ActionBar>
			<IconButton
				icon="plus"
				href="/restaurants/new"
				label="Ajouter un restaurant"
				text="Ajouter un restaurant"
			/>
		</ActionBar>
	{/if}
	{#if !data.loggedIn}
		<ActionBar><Button href="/restaurants/suggest">Suggérer un restaurant</Button></ActionBar>
	{/if}
</main>

<style>
	section :global(.linked) {
		position: relative;
	}
	section :global(.linked:hover) {
		border-color: var(--accent);
	}
	/* A tap shows on the whole tile, not on the name alone. */
	section :global(.linked:has(.stretched:active)) {
		background: var(--panel);
	}
	.stretched {
		-webkit-tap-highlight-color: transparent;
	}
	.stretched::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	section :global(.linked .address-row .icon-actions) {
		position: relative; /* above the tile's link */
	}
	.address-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-2);
	}
	.address-row .icon-actions {
		flex-shrink: 0;
		/* Centre the 44px icons on the last text line instead of adding height. */
		margin-block: calc((1lh - var(--tap)) / 2);
		margin-right: calc(-1 * var(--space-2));
	}
</style>
