<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>Restaurants</h1>
			<a
				class="icon-button"
				href="/restaurants/new"
				aria-label="Ajouter un restaurant"
				title="Ajouter un restaurant"><Icon name="plus" /></a
			>
		</div>
	</header>

	<section>
		<ul class="cards">
			{#each data.restaurants as r (r.id)}
				<li>
					<a class="card" href="/restaurants/{r.id}">
						<strong>{r.name}</strong>
						{#if r.address}<span class="hint">{r.address}</span>{/if}
						<span class="hint">
							{r.visits ? `${r.visits} visite${r.visits === 1 ? '' : 's'}` : 'Pas encore visité'}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
</main>
