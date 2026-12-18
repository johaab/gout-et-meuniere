<script lang="ts">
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
	import Facts from '#lib/components/ui/Facts.svelte';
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
		scoreLabels,
		factLabels,
		returnLabel,
		scoreWords
	} from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let v = $derived(data.visit);
	// "Oui, 3 avis sur 5", ties together: "Mouais ou Non, 2 avis sur 4 chacun".
	function majority(counts: Record<keyof typeof wouldReturnLabels, number>) {
		const total = counts.yes + counts.maybe + counts.no;
		const top = Math.max(counts.yes, counts.maybe, counts.no);
		const answers = (['yes', 'maybe', 'no'] as const).filter((a) => counts[a] === top);
		const names = answers.map((a) => wouldReturnLabels[a]).join(' ou ');
		return `${names}, ${top} avis sur ${total}${answers.length > 1 ? ' chacun' : ''}`;
	}
	// Unknown rows read « Non renseigné », and are left out once the visit is over.
	const unset = 'Non renseigné';
	let menu = $derived(
		(
			[
				['Prix', v.priceChf === null ? unset : `CHF ${v.priceChf}`],
				[
					'Provenance des perches',
					v.perchOrigin ? countryName(v.perchOrigin) : v.result ? unset : 'On ne sait pas'
				],
				['Préparation', describe(v.preparation, preparationLabels, v.preparationOther)],
				['Sauce sur les filets', describe(v.fishSauce, fishSauceLabels, v.fishSauceOther)],
				['Sauces à part', describe(v.dipSauces, dipSauceLabels, v.dipSaucesOther)],
				['Accompagnements', describe(v.sides, sideLabels, v.sidesOther)],
				['Entrée', describe(v.starter, starterLabels, v.starterOther)]
			] as const
		).filter(([, value]) => v.status !== 'closed' || value !== unset)
	);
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
	<PageHeader title={v.restaurant.name} href="/restaurants/{v.restaurant.id}">
		{#snippet actions()}{@render pageActions(false)}{/snippet}
		<Facts
			facts={[
				{ text: formatDate(v.date) },
				!!v.restaurant.address && { text: v.restaurant.address.split('\n').join(', ') },
				{ text: `Créée par ${v.creator}` }
			]}
		/>
		{#if !v.result}<StatusBadge status={v.status} />{/if}
	</PageHeader>

	{#if v.result?.destiny}
		<p class="destiny"><span>Destinée&nbsp;:</span> {v.result.destiny}</p>
	{/if}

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
				<p class="overall">
					<strong>{formatScore(r.score)}</strong> sur 5 · {scoreWords[Math.round(r.score) - 1]}
				</p>
				<p class="hint">
					{r.count} avis
					{#if r.rank}
						·
						<a class="restaurant-link" href="/rankings">
							{r.rank === 1 ? '1er' : `${r.rank}e`} au Perchomètre
						</a>
					{/if}
				</p>
				<dl class="criteria">
					{#each r.criteria as c (c.key)}
						<div class="criterion" class:fact={c.key === 'price' || c.key === 'origin'}>
							<dt>
								{c.key === 'price' || c.key === 'origin'
									? factLabels[c.key]
									: c.key === 'return'
										? returnLabel
										: scoreLabels[c.key].label}
							</dt>
							<dd class="bar" style:--share={c.average / 5} aria-hidden="true"></dd>
							<dd class="value">{formatScore(c.average)}</dd>
						</div>
					{/each}
				</dl>
				<p class="return">Y retourner&nbsp;: {majority(r.wouldReturn)}</p>
				{#if r.mine}
					<p class="hint">
						Ta note&nbsp;: {formatScore(r.mine.average)} · Y retourner&nbsp;: {wouldReturnLabels[
							r.mine.wouldReturn
						]}
					</p>
				{/if}
			</Card>
		</section>
		{#if r.comments.length}
			<section class="comments">
				<h2>Commentaires</h2>
				<CardList items={r.comments} key={(c) => c.id}>
					{#snippet card(c)}
						<Card>
							<blockquote>{c.text}</blockquote>
							<span class="hint">{c.nickname}</span>
						</Card>
					{/snippet}
				</CardList>
			</section>
		{/if}
		<section class="closed-menu">
			<h2>Le menu</h2>
			<Card as="dl">
				{#each menu as [label, value] (label)}
					<dt>{label}</dt>
					<dd>{value}</dd>
				{/each}
			</Card>
		</section>
	{:else}
		<!-- Drafts: no avis yet, « Ouvrir aux avis » above says what comes next. -->
		{#if v.status !== 'draft'}
			<section class="lean">
				<h2>Avis</h2>
				{#if people.length}
					<Card as="ul" class="people">
						{#each people as { key, rating: r, nickname } (key)}
							<li>
								{#if r?.mine}
									<span><strong>Toi</strong></span>
									<span class="hint">
										{formatScore(r.average!)} sur 5 · Y retourner&nbsp;: {wouldReturnLabels[
											r.wouldReturn!
										]}
									</span>
								{:else}
									<span>{nickname}</span>
									<span class="hint">{r ? 'avis donné' : 'en attente'}</span>
								{/if}
							</li>
						{/each}
					</Card>
					<p class="hint">{filled}</p>
				{:else}
					<EmptyState>Aucun avis pour l’instant.</EmptyState>
				{/if}
			</section>
		{/if}

		<section class="lean">
			<h2>Le menu</h2>
			<Card as="dl">
				{#each menu as [label, value] (label)}
					<dt>{label}</dt>
					<dd>{value}</dd>
				{/each}
			</Card>
		</section>

		{#if data.guests}
			<div class="lean">
				<GuestInvites
					invited={data.guests.invited}
					known={data.guests.known}
					link={form && 'link' in form ? form.link : undefined}
					error={form && 'guestError' in form ? form.guestError : undefined}
				/>
			</div>
		{/if}
	{/if}
	<ActionBar quiet={v.status === 'closed'}>
		{@render pageActions(true)}
		{#if data.canRate && !myRating}{@render rate()}{/if}
	</ActionBar>
</main>

<style>
	:global(.restaurant-link) {
		color: var(--accent);
		font-weight: 500;
	}
	.overall {
		color: var(--muted);
	}
	.overall strong {
		font-size: var(--text-2xl);
		line-height: 1;
		color: var(--ink);
	}
	.destiny {
		font-size: var(--text-lg);
		font-weight: 600;
	}
	.destiny span {
		color: var(--muted);
		font-weight: 400;
	}
	/* Label, gauge, value; on phones the gauge gets its own full-width row. */
	.criteria {
		display: grid;
		grid-template-columns: max-content 1fr 3ch;
		gap: var(--space-2) var(--space-3);
		margin-block: var(--space-2);
	}
	.criterion {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: center;
	}
	.criteria dd {
		margin: 0;
	}
	/* Price and origin, scored by the site: apart from the tasters' notes. */
	.criterion:not(.fact) + .fact {
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}
	.criteria .value {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		height: 0.375rem;
		border-radius: 1rem;
		background: linear-gradient(
			to right,
			var(--accent) calc(var(--share) * 100%),
			var(--line-strong) 0
		);
	}
	@media (max-width: 30rem) {
		.criteria {
			grid-template-columns: 1fr 3ch;
			row-gap: var(--space-3);
		}
		.criterion {
			row-gap: var(--space-1);
		}
		.criterion .bar {
			grid-row: 2;
			grid-column: 1 / -1;
		}
	}
	.return {
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}
	.comments :global(ul.cards) {
		grid-template-columns: 1fr; /* one column, read top to bottom */
	}
	.verdict,
	.comments,
	.closed-menu,
	.lean {
		max-width: 40rem;
	}
	/* Who rated: one compact list, name left, state right. */
	.lean :global(.people) {
		margin: 0;
		padding: var(--space-1) 1.25rem;
		list-style: none;
		gap: 0;
	}
	.lean :global(.people li) {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 var(--space-2);
		padding-block: var(--space-2);
	}
	.lean :global(.people li + li) {
		border-top: 1px solid var(--line);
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
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
	}
</style>
