<script lang="ts">
	import { formatDate, statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let r = $derived(data.restaurant);
</script>

<main class="page">
	<header class="page-header">
		<h1>{r.name}</h1>
		{#if r.address}<p>{r.address}</p>{/if}
		{#if r.website}
			<a href={r.website} rel="noopener noreferrer" target="_blank">Site web ↗</a>
		{/if}
	</header>

	<section>
		<h2>Visites ({data.visits.length})</h2>
		{#if data.visits.length}
			<ul class="cards">
				{#each data.visits as v (v.id)}
					<li>
						<a class="card" href="/visits/{v.id}">
							<strong>{formatDate(v.date)}</strong>
							<span class="hint">{v.reviews} critique{v.reviews === 1 ? '' : 's'}</span>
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
</main>
