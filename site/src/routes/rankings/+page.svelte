<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Race from '#lib/components/Race.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<PageHeader title="Le Perchomètre">
		<p>Les restaurants font la course : plus la perche nage loin, meilleure est l’assiette.</p>
		<details class="how">
			<summary>Comment on calcule<Icon name="open" size={14} /></summary>
			<ul>
				<li>Nos critiques répondent à une série de questions et attribuent des notes sur 5.</li>
				<li>Les filets de perche comptent double.</li>
				<li>Vouloir y retourner compte aussi : oui vaut 5, mouais 3 et non 1.</li>
				<li>
					Le prix et la provenance des perches comptent aussi : un plat bon marché et des perches
					d’ici font monter la note, un prix ou une provenance inconnus la font baisser.
				</li>
				<li>La moyenne des avis des critiques forme la note d’une visite.</li>
				<li>
					Si un restaurant est visité plusieurs fois, c’est la moyenne de toutes ses visites qui
					compte.
				</li>
				<li>
					Une mention honorifique est attribuée à chaque poisson en fonction du choix de la majorité
					des critiques.
				</li>
			</ul>
		</details>
	</PageHeader>

	{#if data.race.length}
		<section aria-label="Classement">
			<Race racers={data.race} links={data.loggedIn} />
		</section>
	{:else}
		<EmptyState>La course commence dès qu’une première visite sera complétée.</EmptyState>
	{/if}
</main>

<style>
	/* The race stacks its fish, names and this note in high layers: kept inside the page, so the
	   site menu still opens above them. */
	main {
		isolation: isolate;
	}
	/* A quiet aside under the subtitle, above the race's big fish (Race.svelte). */
	.how {
		position: relative;
		z-index: 300;
		color: var(--muted);
		font-size: var(--text-sm);
	}
	/* The row chevron used everywhere, pointing down once open. */
	summary {
		cursor: pointer;
		width: fit-content;
		display: flex;
		align-items: center;
		gap: var(--space-1);
		list-style: none;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	summary :global(svg) {
		transition: rotate 0.2s;
	}
	.how[open] summary :global(svg) {
		rotate: 90deg;
	}
	@media (prefers-reduced-motion: reduce) {
		summary :global(svg) {
			transition: none;
		}
	}
	.how ul {
		margin: var(--space-2) 0 0;
		padding-left: 1.25rem;
		display: grid;
		gap: var(--space-1);
		max-width: 46rem; /* each line on one row on a laptop */
	}
</style>
