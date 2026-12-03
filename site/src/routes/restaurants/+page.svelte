<script lang="ts">
	import Address from '#lib/components/Address.svelte';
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
					<div class={['card', data.loggedIn && 'linked']}>
						{#if data.loggedIn}
							<!-- The whole tile opens the details, except the icons (their own links). -->
							<a class="stretched" href="/restaurants/{r.id}"><strong>{r.name}</strong></a>
						{:else}
							<strong>{r.name}</strong>
						{/if}
						{#if r.address}<Address address={r.address} muted />{/if}
						<!-- Footer: visit count left (members), links bottom right. -->
						<div class="tile-footer">
							{#if r.visits !== null}
								<span class="hint">
									{r.visits
										? `${r.visits} visite${r.visits === 1 ? '' : 's'}`
										: 'Pas encore visité'}
								</span>
							{:else}
								<span></span>
							{/if}
							<div class="icon-actions">
								<RestaurantLinks name={r.name} address={r.address} website={r.website} />
							</div>
						</div>
					</div>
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
	.linked {
		position: relative;
	}
	.linked:hover {
		border-color: var(--accent);
	}
	.stretched::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.linked .tile-footer .icon-actions {
		position: relative; /* above the tile's link */
	}
	.tile-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
		margin-right: calc(-1 * var(--space-2)); /* icons' padding: line up with the tile edge */
	}
</style>
