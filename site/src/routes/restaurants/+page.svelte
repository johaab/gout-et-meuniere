<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>Restaurants</h1>
			<a class="button compact" href="/restaurants/new" aria-label="Ajouter un restaurant">
				<span class="icon" aria-hidden="true">+</span>
				<span class="label">Ajouter un restaurant</span>
			</a>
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
