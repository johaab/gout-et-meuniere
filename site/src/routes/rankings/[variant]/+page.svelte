<script lang="ts">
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
	</header>

	{#if data.race.length}
		<section aria-label="Classement">
			<Race racers={data.race} mode={data.mode} links={data.loggedIn} />
		</section>
	{:else}
		<p class="hint">La course commence dès qu’une première visite sera complétée.</p>
	{/if}

	<details class="card">
		<summary>Comment on calcule</summary>
		<ul>
			<li>Chaque avis donne une note sur 5, les filets de perche comptent double.</li>
			<li>
				Chaque visite fait la moyenne de ses avis, puis chaque restaurant celle de ses visites.
			</li>
			<li>
				Pour éviter qu’un seul bon vendredi ne gagne la course, chaque restaurant part avec
				{PRIOR_VISITS} visites imaginaires à la moyenne du groupe. Plus il est visité, plus sa vraie note
				compte.
			</li>
			<li>Seules les visites complétées comptent.</li>
		</ul>
	</details>
</main>

<style>
	details {
		position: relative;
		z-index: 300; /* above the race fish (Race.svelte) */
	}
	summary {
		cursor: pointer;
		font-weight: 600;
	}
	details ul {
		margin: var(--space-2) 0 0;
		padding-left: 1.25rem;
		display: grid;
		gap: var(--space-1);
	}
</style>
