<script lang="ts">
	import BackLink from '#lib/components/BackLink.svelte';
	import { enhance } from '$app/forms';
	import {
		cookingLabels,
		countryName,
		formatDate,
		sauceLabels,
		starterLabels,
		statusLabels
	} from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let v = $derived(data.visit);
	let myReview = $derived(v.ratings.some((r) => r.mine));
	let confirmDelete = $state(false);

	const yesNo = (b: boolean | null) => (b === null ? 'Non renseigné' : b ? 'Oui' : 'Non');
</script>

<main class="page">
	<header class="page-header">
		{#if v.status === 'draft'}
			<BackLink href="/me" />
		{:else}
			<BackLink href="/visits" />
		{/if}
		<h1>{v.restaurant.name}</h1>
		<p>{formatDate(v.date)}</p>
		<span class={['badge', v.status === 'open' && 'accent']}>{statusLabels[v.status]}</span>
	</header>

	<!-- One primary action, depending on the status. -->
	<div class="actions">
		{#if v.status === 'open'}
			<a class="button" href="/visits/{v.id}/review">
				{myReview ? 'Modifier ma critique' : 'Ajouter ma critique'}
			</a>
		{:else if v.status === 'draft' && data.canManage}
			<form method="POST" action="?/status" use:enhance>
				<button name="to" value="open">Ouvrir aux critiques</button>
			</form>
		{/if}
	</div>
	{#if form?.error}<p class="error">{form.error}</p>{/if}

	<div class="columns">
		<section>
			<h2>Le menu</h2>
			<dl class="card">
				<dt>Prix</dt>
				<dd>{v.priceChf === null ? 'Non renseigné' : `CHF ${v.priceChf}`}</dd>
				<dt>Origine des perches</dt>
				<dd>{v.perchOrigin ? countryName(v.perchOrigin) : 'On ne sait pas'}</dd>
				<dt>Cuisson</dt>
				<dd>{v.cooking ? cookingLabels[v.cooking] : 'Non renseigné'}</dd>
				<dt>Sauces</dt>
				<dd>
					{v.sauces?.length ? v.sauces.map((s) => sauceLabels[s]).join(', ') : 'Non renseigné'}
				</dd>
				<dt>Frites</dt>
				<dd>{yesNo(v.hasFries)}</dd>
				<dt>Autres accompagnements</dt>
				<dd>{v.otherSides ?? 'Non renseigné'}</dd>
				<dt>Entrée</dt>
				<dd>{v.starter ? starterLabels[v.starter] : 'Non renseigné'}</dd>
				{#if v.preparationNotes}
					<dt>Précisions</dt>
					<dd>{v.preparationNotes}</dd>
				{/if}
			</dl>
		</section>

		<div class="side">
			<section>
				<h2>Le restaurant</h2>
				<div class="card">
					{#if v.restaurant.address}<p>{v.restaurant.address}</p>{/if}
					{#if v.restaurant.website}
						<a href={v.restaurant.website} rel="noopener noreferrer" target="_blank">Site web ↗</a>
					{/if}
				</div>
			</section>

			<section>
				<h2>Critiques ({v.ratings.length})</h2>
				{#if v.ratings.length}
					<ul class="cards">
						{#each v.ratings as r (r.id)}
							<li class="card">{r.nickname}{r.mine ? ' (toi)' : ''}</li>
						{/each}
					</ul>
				{:else if v.status === 'draft'}
					<p class="hint">Les critiques seront possibles une fois la visite ouverte.</p>
				{:else}
					<p class="hint">Aucune critique pour l’instant.</p>
				{/if}
			</section>

			{#if (data.canManage && v.status !== 'closed') || (data.isAdmin && v.status === 'closed')}
				<section>
					<h2>Gestion</h2>
					<p class="hint">Créée par {v.creator}.</p>
					<div class="actions">
						{#if v.status !== 'closed'}
							<a class="button secondary" href="/visits/{v.id}/edit">Modifier la visite</a>
						{/if}
						{#if v.status === 'open'}
							<form method="POST" action="?/status" use:enhance>
								<button class="secondary" name="to" value="closed">Fermer la visite</button>
							</form>
						{:else if v.status === 'closed'}
							<form method="POST" action="?/status" use:enhance>
								<button class="secondary" name="to" value="open">Rouvrir (admin)</button>
							</form>
						{:else if confirmDelete}
							<form method="POST" action="?/delete" use:enhance>
								<button class="danger">Confirmer la suppression</button>
							</form>
							<button class="secondary" onclick={() => (confirmDelete = false)}>Annuler</button>
						{:else}
							<button class="secondary" onclick={() => (confirmDelete = true)}>Supprimer</button>
						{/if}
					</div>
					{#if v.status === 'open'}
						<p class="hint">Une fois fermée, la visite est figée et pourra être publiée.</p>
					{/if}
				</section>
			{/if}
		</div>
	</div>
</main>

<style>
	dl {
		grid-template-columns: max-content 1fr;
		gap: var(--space-2) var(--space-3);
		margin: 0;
	}
	.side {
		display: grid;
		gap: var(--space-5);
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
</style>
