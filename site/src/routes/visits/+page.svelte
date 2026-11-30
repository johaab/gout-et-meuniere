<script lang="ts">
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const sections: { status: VisitStatus; title: string; empty: string }[] = [
		{ status: 'open', title: 'Ouvertes aux critiques', empty: 'Aucune visite ouverte.' },
		{ status: 'draft', title: 'En préparation', empty: 'Aucun brouillon.' },
		{ status: 'closed', title: 'Terminées', empty: 'Aucune visite terminée.' }
	];
</script>

<main class="page">
	<p><a href="/">← Accueil</a></p>
	<h1>Visites</h1>
	<p><a class="button" href="/visits/new">Nouvelle visite</a></p>

	{#each sections as section (section.status)}
		{@const visits = data.visits.filter((v) => v.status === section.status)}
		<h2>{section.title}</h2>
		{#if visits.length === 0}
			<p class="hint">{section.empty}</p>
		{:else}
			<ul>
				{#each visits as v (v.id)}
					<li class="card">
						<a href="/visits/{v.id}"><strong>{v.restaurant}</strong></a>
						<span class="hint">{formatDate(v.date)}</span>
						<span class="hint">
							{v.reviews} critique{v.reviews === 1 ? '' : 's'}{v.reviewedByMe
								? ' · dont la tienne'
								: ''}
						</span>
						{#if v.status === 'open' && !v.reviewedByMe}
							<a class="button" href="/visits/{v.id}/review">Ajouter ma critique</a>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	{/each}
</main>

<style>
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		gap: 0.75rem;
	}
	li {
		display: grid;
		gap: 0.25rem;
	}
</style>
