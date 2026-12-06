<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import Race from '#lib/components/Race.svelte';
	import { PRIOR_VISITS } from '#lib/ranking.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<main class="page">
	<header class="page-header">
		<h1>Le Perchomètre</h1>
		<p>Nos restaurants à la course : plus la perche nage loin, meilleure est l’assiette.</p>
		<details class="how">
			<summary>Comment on calcule<Icon name="open" size={14} /></summary>
			<ul>
				<li>Nos critiques répondent à une série de questions et attribuent des notes sur 5.</li>
				<li>
					La moyenne des avis des critiques forme la note d’une visite. Si un restaurant est visité
					plusieurs fois, c’est la moyenne de toutes ses visites qui compte.
				</li>
				<li>
					Pour éviter qu’un seul bon vendredi ne gagne la course, chaque restaurant part avec
					{PRIOR_VISITS} visites imaginaires à la moyenne du groupe. Plus il est visité, plus sa vraie
					note compte.
				</li>
				<li>Seules les visites complétées comptent.</li>
			</ul>
		</details>
	</header>

	{#if data.race.length}
		<section aria-label="Classement">
			<Race racers={data.race} mode={data.mode} links={data.loggedIn} />
		</section>
	{:else}
		<p class="hint">La course commence dès qu’une première visite sera complétée.</p>
	{/if}
</main>

<style>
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
		max-width: 40rem;
	}
</style>
