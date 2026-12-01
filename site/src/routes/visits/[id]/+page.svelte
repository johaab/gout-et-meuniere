<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import {
		cookingLabels,
		countryName,
		formatDate,
		sauceLabels,
		starterLabels,
		statusLabels,
		wouldReturnLabels
	} from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let v = $derived(data.visit);
	let myReview = $derived(v.ratings.some((r) => r.mine));

	const yesNo = (b: boolean | null) => (b === null ? 'Non renseigné' : b ? 'Oui' : 'Non');
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{v.restaurant.name}</h1>
			<div class="icon-actions">
				{#if data.canManage && v.status !== 'closed'}
					<EditLink href="/visits/{v.id}/edit" label="la visite" />
				{/if}
				{#if v.status === 'open' && data.canManage}
					<ConfirmIconButton
						icon="lock"
						action="?/status"
						fields={{ to: 'closed' }}
						label="Fermer la visite"
						question="Fermer la visite ?"
						detail="Plus personne ne pourra ajouter ou modifier sa critique. Seul un admin peut la rouvrir."
						confirmLabel="Fermer"
					/>
				{:else if v.status === 'closed' && data.isAdmin}
					<ConfirmIconButton
						icon="unlock"
						action="?/status"
						fields={{ to: 'open' }}
						label="Rouvrir la visite"
						question="Rouvrir la visite ?"
						detail="Chacun pourra à nouveau ajouter ou modifier sa critique."
						confirmLabel="Rouvrir"
					/>
				{/if}
				{#if data.deletable}
					<DeleteButton action="?/delete" id={v.id} label="la visite du {formatDate(v.date)}" />
				{/if}
			</div>
		</div>
		<p>{formatDate(v.date)}</p>
		<span class={['badge', v.status === 'open' && 'accent']}>{statusLabels[v.status]}</span>
		<p class="hint">Créée par {v.creator}</p>
	</header>

	<!-- One primary action, depending on the status. -->
	<div class="actions">
		{#if v.status === 'open' && !myReview}
			<a class="button" href="/visits/{v.id}/review">Ajouter ma critique</a>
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
				<h2>
					Critiques ({v.expected ? `${v.ratings.length} / ${v.expected}` : v.ratings.length})
				</h2>
				{#if v.ratings.length || v.waiting.length}
					<ul class="cards">
						{#each v.ratings as r (r.id)}
							{#if r.mine}
								<li>
									<svelte:element
										this={v.status === 'open' ? 'a' : 'div'}
										class="card"
										href={v.status === 'open' ? `/visits/${v.id}/review` : undefined}
									>
										<strong>Ma critique</strong>
										<span>
											Moyenne {r.average} sur 5 · Y retourner : {wouldReturnLabels[r.wouldReturn]}
										</span>
										{#if v.status === 'open'}<span class="badge accent">Modifiable</span>{/if}
									</svelte:element>
								</li>
							{:else}
								<li class="card">{r.nickname}</li>
							{/if}
						{/each}
						{#each v.waiting as w (w.id)}
							<li class="card waiting">{w.nickname} <span class="hint">en attente</span></li>
						{/each}
					</ul>
				{:else if v.status === 'draft'}
					<p class="hint">Les critiques seront possibles une fois la visite ouverte.</p>
				{:else}
					<p class="hint">Aucune critique pour l’instant.</p>
				{/if}
			</section>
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
	.waiting {
		border-style: dashed;
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
</style>
