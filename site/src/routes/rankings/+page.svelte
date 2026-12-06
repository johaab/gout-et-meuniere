<script lang="ts">
	import Race from '#lib/components/Race.svelte';
	import { PRIOR_VISITS } from '#lib/ranking.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

{#if data.race.length}
	<main class="page">
		<header class="page-header">
			<h1>Le Perchomètre</h1>
			<p>Nos restaurants à la course : plus la perche nage loin, meilleure est l’assiette.</p>
		</header>

		<section aria-label="Classement">
			<Race racers={data.race} links={data.loggedIn} />
		</section>

		<details class="card">
			<summary>Comment on calcule</summary>
			<ul>
				<li>Chaque avis donne une note sur 5, les filets de perche comptent double.</li>
				<li>
					Chaque visite fait la moyenne de ses avis, puis chaque restaurant celle de ses visites.
				</li>
				<li>
					Pour éviter qu’un seul bon vendredi ne gagne la course, chaque restaurant part avec
					{PRIOR_VISITS} visites imaginaires à la moyenne du groupe. Plus il est visité, plus sa vraie
					note compte.
				</li>
				<li>Seules les visites complétées comptent.</li>
			</ul>
		</details>
	</main>
{:else}
	<main class="centered-page">
		<h1>Le Perchomètre</h1>
		<p class="joke">On ne classe pas les perches avant de les avoir goûtées.</p>
		<p class="hint">La course commence dès qu’une première visite sera complétée.</p>
	</main>
{/if}

<style>
	h1 {
		font-size: var(--text-2xl);
	}
	.joke {
		max-width: 28rem;
		color: var(--muted);
		font-size: var(--text-lg);
	}
	.hint {
		max-width: 28rem;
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
