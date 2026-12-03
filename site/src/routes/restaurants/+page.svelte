<script lang="ts">
	import RestaurantLinks from '#lib/components/RestaurantLinks.svelte';
	import ListCount from '#lib/components/ListCount.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>Restaurants</h1>
			{#if data.loggedIn}<a
					class="icon-button wide-only"
					href="/restaurants/new"
					aria-label="Ajouter un restaurant"
					title="Ajouter un restaurant"><Icon name="plus" /></a
				>{/if}
		</div>
	</header>

	<section>
		<ul class="cards">
			{#each data.restaurants as r (r.id)}
				<li>
					{#if data.loggedIn}
						<a class="card" href="/restaurants/{r.id}">
							<strong>{r.name}</strong>
							{#if r.address}<span class="hint">{r.address}</span>{/if}
							<span class="hint">
								{r.visits ? `${r.visits} visite${r.visits === 1 ? '' : 's'}` : 'Pas encore visité'}
							</span>
						</a>
					{:else}
						<!-- Anonymous visitors: no details page, just the links to Maps and the website. -->
						<div class="card public">
							<div>
								<strong>{r.name}</strong>
								{#if r.address}<span class="hint">{r.address}</span>{/if}
							</div>
							<div class="icon-actions">
								<RestaurantLinks name={r.name} address={r.address} website={r.website} />
							</div>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
		<ListCount count={data.restaurants.length} one="restaurant" many="restaurants" />
	</section>
	{#if data.loggedIn}
		<ActionBar>
			<a class="icon-button" href="/restaurants/new"
				><Icon name="plus" /><span>Ajouter un restaurant</span></a
			>
		</ActionBar>
	{/if}
</main>

<style>
	.public {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}
	.public > div:first-child {
		display: grid;
	}
</style>
