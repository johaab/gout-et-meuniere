<script lang="ts">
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

	const yesNo = (b: boolean | null) => (b === null ? '—' : b ? 'Oui' : 'Non');
</script>

<main class="page">
	<p><a href="/visits">← Visites</a></p>
	<h1>{v.restaurant.name}</h1>
	<p>
		{formatDate(v.date)} · <span class="badge">{statusLabels[v.status]}</span>
	</p>
	{#if v.restaurant.address}<p class="hint">{v.restaurant.address}</p>{/if}
	{#if v.restaurant.website}
		<p><a href={v.restaurant.website} rel="noopener noreferrer" target="_blank">Site web ↗</a></p>
	{/if}

	<dl class="card">
		<dt>Prix</dt>
		<dd>{v.priceChf === null ? '—' : `CHF ${v.priceChf}`}</dd>
		<dt>Origine des perches</dt>
		<dd>{v.perchOrigin ? countryName(v.perchOrigin) : 'On ne sait pas'}</dd>
		<dt>Cuisson</dt>
		<dd>{v.cooking ? cookingLabels[v.cooking] : '—'}</dd>
		<dt>Sauces</dt>
		<dd>{v.sauces?.length ? v.sauces.map((s) => sauceLabels[s]).join(', ') : '—'}</dd>
		<dt>Frites</dt>
		<dd>{yesNo(v.hasFries)}</dd>
		<dt>Autres accompagnements</dt>
		<dd>{v.otherSides ?? '—'}</dd>
		<dt>Entrée</dt>
		<dd>{v.starter ? starterLabels[v.starter] : '—'}</dd>
		{#if v.preparationNotes}
			<dt>Précisions</dt>
			<dd>{v.preparationNotes}</dd>
		{/if}
		<dt>Créée par</dt>
		<dd>{v.creator}</dd>
	</dl>

	<h2>Critiques ({v.ratings.length})</h2>
	{#if v.ratings.length}
		<ul>
			{#each v.ratings as r (r.id)}
				<li>{r.nickname}{r.mine ? ' (toi)' : ''}</li>
			{/each}
		</ul>
	{/if}
	{#if v.status === 'open'}
		<p>
			<a class="button" href="/visits/{v.id}/review">
				{myReview ? 'Modifier ma critique' : 'Ajouter ma critique'}
			</a>
		</p>
	{:else if v.status === 'draft'}
		<p class="hint">Les critiques seront possibles une fois la visite ouverte.</p>
	{/if}

	{#if data.canManage || data.isAdmin}
		<h2>Gestion</h2>
		{#if form?.error}<p class="error">{form.error}</p>{/if}
		<div class="actions">
			{#if v.status !== 'closed' && data.canManage}
				<a class="button secondary" href="/visits/{v.id}/edit">Modifier la visite</a>
			{/if}
			<form method="POST" action="?/status" use:enhance>
				{#if v.status === 'draft' && data.canManage}
					<button name="to" value="open">Ouvrir aux critiques</button>
				{:else if v.status === 'open' && data.canManage}
					<button name="to" value="closed">Fermer la visite</button>
				{:else if v.status === 'closed' && data.isAdmin}
					<button name="to" value="open" class="secondary">Rouvrir (admin)</button>
				{/if}
			</form>
			{#if v.status === 'draft' && data.canManage}
				{#if confirmDelete}
					<form method="POST" action="?/delete" use:enhance>
						<button class="danger">Confirmer la suppression</button>
					</form>
					<button class="secondary" onclick={() => (confirmDelete = false)}>Annuler</button>
				{:else}
					<button class="secondary" onclick={() => (confirmDelete = true)}>Supprimer</button>
				{/if}
			{/if}
		</div>
		{#if v.status === 'open'}
			<p class="hint">Une fois fermée, la visite est figée et pourra être publiée.</p>
		{/if}
	{/if}
</main>

<style>
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.25rem 1rem;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
</style>
