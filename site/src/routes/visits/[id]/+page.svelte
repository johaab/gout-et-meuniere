<script lang="ts">
	import Address from '#lib/components/Address.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import { enhance } from '$app/forms';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import GuestInvites from '#lib/components/GuestInvites.svelte';
	import {
		describe,
		dipSauceLabels,
		fishSauceLabels,
		preparationLabels,
		sideLabels,
		countryName,
		formatDate,
		starterLabels,
		wouldReturnLabels
	} from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let v = $derived(data.visit);
	// "1/3 avis remplis" when attendees are known, else "2 avis remplis".
	let filled = $derived(
		v.expected
			? `${v.ratings.length}/${v.expected} avis remplis`
			: `${v.ratings.length} avis rempli${v.ratings.length > 1 ? 's' : ''}`
	);
	let myRating = $derived(v.ratings.some((r) => r.mine));

	// Back from « Mon avis »: thanks once, then a clean address (a reload doesn't thank again).
	let saved = $state(false);
	onMount(() => {
		if (!page.url.searchParams.has('avis')) return;
		saved = true;
		const url = new URL(page.url.href);
		url.searchParams.delete('avis');
		replaceState(url, page.state);
	});
</script>

{#snippet rate()}
	<a class="button rate" href="/visits/{v.id}/rating">Donner mon avis</a>
{/snippet}

{#snippet pageActions(bar: boolean)}
	{#if data.canManage && v.status !== 'closed'}
		<EditLink href="/visits/{v.id}/edit" label="la visite" text={bar ? 'Modifier' : undefined} />
	{/if}
	{#if v.status === 'open' && data.canManage}
		<ConfirmIconButton
			icon="lock"
			text={bar ? 'Fermer' : undefined}
			action="?/status"
			fields={{ to: 'closed' }}
			label="Fermer la visite"
			question="Fermer la visite ?"
			detail="Plus personne ne pourra donner ou modifier son avis. Seul un admin peut la rouvrir."
			confirmLabel="Fermer"
		/>
	{:else if v.status === 'closed' && data.isAdmin}
		<ConfirmIconButton
			icon="unlock"
			text={bar ? 'Rouvrir' : undefined}
			action="?/status"
			fields={{ to: 'open' }}
			label="Rouvrir la visite"
			question="Rouvrir la visite ?"
			detail="Chacun pourra à nouveau donner ou modifier son avis."
			confirmLabel="Rouvrir"
		/>
	{/if}
	{#if data.deletable}
		<DeleteButton
			action="?/delete"
			label="la visite du {formatDate(v.date)}"
			text={bar ? 'Supprimer' : undefined}
		/>
	{/if}
{/snippet}

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{v.restaurant.name}</h1>
			<div class="icon-actions wide-only">{@render pageActions(false)}</div>
		</div>
		<p>{formatDate(v.date)}</p>
		<StatusBadge status={v.status} />
		<p class="hint">Créée par {v.creator}</p>
	</header>

	{#if saved}
		<p class="card" role="status">
			Merci&nbsp;! Ton avis est enregistré. Tu peux le modifier tant que la visite est ouverte.
		</p>
	{/if}

	<!-- One primary action, depending on the status. On phones « Donner mon avis » sits in the
	     action bar, within thumb reach. -->
	<div class={['actions', data.canRate && !myRating && 'wide-only']}>
		{#if data.canRate && !myRating}
			{@render rate()}
		{:else if data.canRate}
			<a class="button secondary" href="/visits/{v.id}/rating">Modifier mon avis</a>
		{:else if v.status === 'draft' && data.canManage}
			<form method="POST" action="?/status" use:enhance>
				<button name="to" value="open">Ouvrir aux avis</button>
			</form>
		{/if}
	</div>
	{#if form && 'error' in form}<p class="alert" role="alert">{form.error}</p>{/if}

	<div class="columns">
		<div class="column">
			<section>
				<h2>Le menu</h2>
				<dl class="card">
					<dt>Prix</dt>
					<dd>{v.priceChf === null ? 'Non renseigné' : `CHF ${v.priceChf}`}</dd>
					<dt>Origine des perches</dt>
					<dd>{v.perchOrigin ? countryName(v.perchOrigin) : 'On ne sait pas'}</dd>
					<dt>Préparation</dt>
					<dd>{describe(v.preparation, preparationLabels, v.preparationOther)}</dd>
					<dt>Sauce sur les filets</dt>
					<dd>{describe(v.fishSauce, fishSauceLabels, v.fishSauceOther)}</dd>
					<dt>Sauces à part</dt>
					<dd>{describe(v.dipSauces, dipSauceLabels, v.dipSaucesOther)}</dd>
					<dt>Accompagnements</dt>
					<dd>{describe(v.sides, sideLabels, v.sidesOther)}</dd>
					<dt>Entrée</dt>
					<dd>{describe(v.starter, starterLabels, v.starterOther)}</dd>
				</dl>
			</section>

			{#if data.guests}
				<GuestInvites
					invited={data.guests.invited}
					known={data.guests.known}
					link={form && 'link' in form ? form.link : undefined}
					error={form && 'guestError' in form ? form.guestError : undefined}
				/>
			{/if}
		</div>

		<div class="column">
			<section>
				<h2>Le restaurant</h2>
				<a class="card" href="/restaurants/{v.restaurant.id}">
					<strong>{v.restaurant.name}</strong>
					{#if v.restaurant.address}<Address address={v.restaurant.address} muted />{/if}
				</a>
			</section>

			<section>
				<h2>Avis</h2>
				{#if v.ratings.length || v.waiting.length}
					<ul class="cards">
						{#each v.ratings as r (r.id)}
							{#if r.mine}
								<li>
									<svelte:element
										this={v.status === 'open' ? 'a' : 'div'}
										class="card"
										href={v.status === 'open' ? `/visits/${v.id}/rating` : undefined}
									>
										<strong>Mon avis</strong>
										<span>
											Moyenne {r.average} sur 5 · Y retourner : {wouldReturnLabels[r.wouldReturn!]}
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
					<p class="hint">Les avis seront possibles une fois la visite ouverte.</p>
				{:else}
					<p class="hint">Aucun avis pour l’instant.</p>
				{/if}
				{#if v.ratings.length || v.expected}
					<p class="hint">
						{filled}
					</p>
				{/if}
			</section>
		</div>
	</div>
	<ActionBar>
		{@render pageActions(true)}
		{#if data.canRate && !myRating}{@render rate()}{/if}
	</ActionBar>
</main>

<style>
	/* Next to the managers' icons in the phone bar: one line. */
	.rate {
		white-space: nowrap;
	}
	dl {
		grid-template-columns: max-content 1fr;
		gap: var(--space-2) var(--space-3);
		margin: 0;
	}
	.column {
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
