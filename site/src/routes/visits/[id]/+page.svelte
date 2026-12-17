<script lang="ts">
	import Address from '#lib/components/Address.svelte';
	import StatusBadge from '#lib/components/StatusBadge.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import GuestInvites from '#lib/components/GuestInvites.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import {
		formatScore,
		describe,
		dipSauceLabels,
		fishSauceLabels,
		preparationLabels,
		sideLabels,
		countryName,
		formatDate,
		ratingCount,
		starterLabels,
		wouldReturnLabels,
		scoreLabels
	} from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let v = $derived(data.visit);
	// "Oui (3/5)", ties listed together: "Mouais (2/4), Non (2/4)".
	function majority(counts: Record<keyof typeof wouldReturnLabels, number>) {
		const total = counts.yes + counts.maybe + counts.no;
		const top = Math.max(counts.yes, counts.maybe, counts.no);
		return (['yes', 'maybe', 'no'] as const)
			.filter((a) => counts[a] === top)
			.map((a) => `${wouldReturnLabels[a]} (${top}/${total})`)
			.join(', ');
	}
	let filled = $derived(ratingCount(v.ratings.length, v.expected));
	let myRating = $derived(v.ratings.some((r) => r.mine));
	// Ratings first, then the attendees still expected.
	let people = $derived([
		...v.ratings.map((r) => ({ key: `r${r.id}`, rating: r, nickname: r.nickname })),
		...v.waiting.map((w) => ({ key: `w${w.id}`, rating: undefined, nickname: w.nickname }))
	]);

	// After saving: thank once, then drop the query from the address.
	let saved = $state(false);
	onMount(() => {
		if (!page.url.searchParams.has('avis')) return;
		saved = true;
		const url = new URL(page.url.href);
		url.searchParams.delete('avis');
		goto(url, { state: page.state, shallow: true, replace: true });
	});
</script>

{#snippet rate()}
	<Button class="rate" href="/visits/{v.id}/rating">Donner mon avis</Button>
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
	<PageHeader title={v.restaurant.name}>
		{#snippet actions()}{@render pageActions(false)}{/snippet}
		<p>{formatDate(v.date)}</p>
		<p class="hint">Créée par {v.creator}</p>
		<StatusBadge status={v.status} />
	</PageHeader>

	{#if saved}
		<Card as="p" role="status">
			Merci&nbsp;! Ton avis est enregistré. Tu peux le modifier tant que la visite est ouverte.
		</Card>
	{/if}

	<!-- One primary action, depending on the status. -->
	<div class={['actions', data.canRate && !myRating && 'wide-only']}>
		{#if data.canRate && !myRating}
			{@render rate()}
		{:else if data.canRate}
			<Button variant="secondary" href="/visits/{v.id}/rating">Modifier mon avis</Button>
		{:else if v.status === 'draft' && data.canManage}
			<form method="POST" action="?/status" use:enhance>
				<Button name="to" value="open">Ouvrir aux avis</Button>
			</form>
		{/if}
	</div>
	{#if form && 'error' in form}<Alert>{form.error}</Alert>{/if}

	{#if v.result}
		{@const r = v.result}
		<section class="verdict">
			<h2>Le verdict</h2>
			<Card>
				<p class="overall"><strong>{formatScore(r.score)}</strong> sur 5</p>
				<dl class="criteria">
					{#each r.criteria as c (c.key)}
						<dt>{scoreLabels[c.key].label}</dt>
						<dd><span class="bar" style:--share={c.average / 5}></span></dd>
						<dd class="value">{formatScore(c.average)}</dd>
					{/each}
				</dl>
				<p>Y retourner : {majority(r.wouldReturn)}</p>
			</Card>
			{#if r.comments.length}
				<h3>Commentaires</h3>
				<CardList items={r.comments} key={(c) => c.id}>
					{#snippet card(c)}
						<Card>
							<blockquote>{c.text}</blockquote>
							<span class="hint">{c.nickname}</span>
						</Card>
					{/snippet}
				</CardList>
			{/if}
		</section>
	{/if}

	<div class="columns">
		<div class="column">
			<section>
				<h2>Le menu</h2>
				<Card as="dl">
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
				</Card>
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
				<Card href="/restaurants/{v.restaurant.id}">
					<strong>{v.restaurant.name}</strong>
					{#if v.restaurant.address}<Address address={v.restaurant.address} muted />{/if}
				</Card>
			</section>

			<section>
				<h2>Avis</h2>
				{#if people.length}
					<CardList items={people} key={(p) => p.key}>
						{#snippet card({ rating: r, nickname })}
							{#if r?.mine}
								<Card href={v.status === 'open' ? `/visits/${v.id}/rating` : undefined}>
									<strong>Mon avis</strong>
									<span>
										Moyenne {formatScore(r.average!)} sur 5 · Y retourner : {wouldReturnLabels[
											r.wouldReturn!
										]}
									</span>
									{#if v.status === 'open'}<Badge tone="accent">Modifiable</Badge>{/if}
								</Card>
							{:else if r}
								<Card>{nickname}</Card>
							{:else}
								<Card class="waiting">{nickname} <span class="hint">en attente</span></Card>
							{/if}
						{/snippet}
					</CardList>
				{:else if v.status === 'draft'}
					<EmptyState>Les avis seront possibles une fois la visite ouverte.</EmptyState>
				{:else}
					<EmptyState>Aucun avis pour l’instant.</EmptyState>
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
	.overall {
		color: var(--muted);
	}
	.overall strong {
		font-size: var(--text-2xl);
		line-height: 1;
		color: var(--ink);
	}
	.verdict dl.criteria {
		display: grid;
		grid-template-columns:
			minmax(0, max-content) minmax(4rem, 8rem)
			3ch; /* gauges of one length, 5 when full */
		justify-content: start;
		gap: var(--space-1) var(--space-3);
		align-items: center;
	}
	.criteria dd {
		margin: 0;
	}
	.criteria .value {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		display: block;
		height: 0.375rem;
		border-radius: 1rem;
		background: linear-gradient(to right, var(--accent) calc(var(--share) * 100%), var(--line) 0);
	}
	.verdict h3 {
		margin: var(--space-3) 0 0;
	}
	blockquote {
		margin: 0;
	}
	:global(.button.rate) {
		white-space: nowrap;
	}
	section :global(dl) {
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
	section :global(.waiting) {
		border-style: dashed;
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
</style>
