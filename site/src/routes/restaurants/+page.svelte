<script lang="ts">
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
					<a class="card" href="/restaurants/{r.id}">
						<strong>{r.name}</strong>
						{#if r.address}<span class="hint">{r.address}</span>{/if}
						{#if r.visits !== null}
							<span class="hint">
								{r.visits ? `${r.visits} visite${r.visits === 1 ? '' : 's'}` : 'Pas encore visité'}
							</span>
						{/if}
					</a>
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
