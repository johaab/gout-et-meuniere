<script lang="ts">
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<a class="back" href="/me">← Mon profil</a>
		<div class="title-row">
			<h1>Tous les brouillons</h1>
			<a class="button compact" href="/visits/new" aria-label="Ajouter une visite">
				<span class="icon" aria-hidden="true">+</span>
				<span class="label">Ajouter une visite</span>
			</a>
		</div>
		<p class="hint">
			Visites préparées à l’avance. Ouvre-les le jour J pour que chacun puisse les critiquer.
		</p>
	</header>

	<section>
		{#if data.drafts.length}
			<ul class="cards">
				{#each data.drafts as d (d.id)}
					<li>
						<a class="card" href="/visits/{d.id}">
							<strong>{d.restaurant}</strong>
							<span class="hint">{formatDate(d.date)}</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Aucun brouillon.</p>
		{/if}
	</section>
</main>
