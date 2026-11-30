<script lang="ts">
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const sections: { status: VisitStatus; title: string; empty: string }[] = [
		{ status: 'open', title: 'Ouvertes aux critiques', empty: 'Aucune visite ouverte.' },
		{ status: 'closed', title: 'Terminées', empty: 'Aucune visite terminée.' }
	];
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>Visites</h1>
			<a class="button compact" href="/visits/new" aria-label="Ajouter une visite">
				<span class="icon" aria-hidden="true">+</span>
				<span class="label">Ajouter une visite</span>
			</a>
		</div>
		<p class="hint">Choisis une visite ouverte pour ajouter ta critique.</p>
	</header>

	{#each sections as section (section.status)}
		{@const visits = data.visits.filter((v) => v.status === section.status)}
		<section>
			<h2>{section.title}</h2>
			{#if visits.length === 0}
				<p class="hint">{section.empty}</p>
			{:else}
				<ul class="cards">
					{#each visits as v (v.id)}
						<li>
							<a class={['card', v.status === 'closed' && 'closed']} href="/visits/{v.id}">
								<strong>{v.restaurant}</strong>
								<span class="hint">{formatDate(v.date)}</span>
								<span class="hint">
									{v.reviews} critique{v.reviews === 1 ? '' : 's'}{v.reviewedByMe
										? ' · dont la tienne'
										: ''}
								</span>
								{#if v.status === 'open' && !v.reviewedByMe}
									<span class="badge accent">À critiquer</span>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</main>

<style>
	/* Finished visits: still reachable, visually in the background. */
	.closed {
		opacity: 0.55;
		filter: grayscale(1);
	}
	.closed:hover {
		opacity: 0.8;
	}
</style>
