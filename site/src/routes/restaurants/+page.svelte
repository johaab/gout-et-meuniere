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
			<h1>Les Restaurants</h1>
			{#if data.loggedIn}<a
					class="icon-button wide-only"
					href="/restaurants/new"
					aria-label="Ajouter un restaurant"
					title="Ajouter un restaurant"
				>
					<Icon name="plus" />
				</a>{:else}<a class="button wide-only" href="/restaurants/suggest">
					Suggérer un restaurant
				</a>{/if}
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
					</div>
				</li>
			{/each}
		</ul>
		<ListCount count={data.restaurants.length} one="restaurant" many="restaurants" />
	</section>
	{#if data.loggedIn}
		<ActionBar>
			<a class="icon-button" href="/restaurants/new">
				<Icon name="plus" /><span>Ajouter un restaurant</span>
			</a>
		</ActionBar>
	{/if}
	{#if !data.loggedIn}
		<ActionBar><a class="button" href="/restaurants/suggest">Suggérer un restaurant</a></ActionBar>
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
	.linked .address-row .icon-actions {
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
