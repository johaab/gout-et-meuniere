<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate, ratingCount } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const sections: { status: VisitStatus; title: string; empty: string }[] = [
		{ status: 'open', title: 'Ouvertes aux avis', empty: 'Aucune visite ouverte.' },
		{ status: 'closed', title: 'Terminées', empty: 'Aucune visite terminée.' }
	];
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>Nos Visites</h1>
			<a
				class="icon-button wide-only"
				href="/visits/new"
				aria-label="Ajouter une visite"
				title="Ajouter une visite"
			>
				<Icon name="plus" />
			</a>
		</div>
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
									{ratingCount(v.ratings, v.expected)}{v.ratedByMe ? ' · dont le tien' : ''}
								</span>
								{#if v.canRate && !v.ratedByMe}
									<span class="badge accent">Avis attendu</span>
								{/if}
							</a>
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
	<ActionBar>
		<a class="icon-button" href="/visits/new">
			<Icon name="plus" /><span>Ajouter une visite</span>
		</a>
	</ActionBar>
</main>

<style>
	/* Finished visits: still reachable, visually in the background. */
	.closed {
		opacity: 0.75;
		filter: grayscale(1);
	}
	.closed:hover {
		opacity: 0.8;
	}
</style>
