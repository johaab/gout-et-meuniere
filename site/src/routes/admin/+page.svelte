<script lang="ts">
	import Tabs from '#lib/components/Tabs.svelte';
	import ListCount from '#lib/components/ListCount.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import { formatScore, accessLabels, restaurantTodoLabels, statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let locating = $state(false);

	// Counts show what waits for an admin, the same total as on the gear.
	let tabs = $derived([
		{
			id: 'members',
			label: 'Membres et invités',
			short: 'Membres',
			count: data.adminTodo?.access
		},
		{ id: 'restaurants', label: 'Restaurants', count: data.adminTodo?.restaurants },
		{ id: 'visits', label: 'Visites' },
		{ id: 'ratings', label: 'Avis' },
		{ id: 'suggestions', label: 'Suggestions', count: data.adminTodo?.suggestions }
	]);
	const words = {
		members: ['membre', 'membres'],
		restaurants: ['restaurant', 'restaurants'],
		visits: ['visite', 'visites'],
		ratings: ['avis', 'avis'],
		suggestions: ['suggestion', 'suggestions']
	};
	let rows = $derived(
		{
			members: data.members.length,
			restaurants: data.restaurants.length,
			visits: data.visits.length,
			ratings: data.ratings.length,
			suggestions: data.suggestions.length
		}[data.tab]
	);
	const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
	const placementText = (p: { located: number; unplaced: number; unreachable: number }) =>
		p.located + p.unplaced + p.unreachable === 0
			? 'Tous les restaurants sont déjà sur la carte'
			: [
					p.located && plural(p.located, 'placé'),
					p.unplaced && plural(p.unplaced, 'introuvable'),
					p.unreachable && 'service de cartes injoignable, réessaie plus tard'
				]
					.filter(Boolean)
					.join(', ');
	const shortDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CH');
</script>

{#snippet open(href: string, label: string)}
	<IconButton icon="open" {href} label="Ouvrir {label}" title="Ouvrir" />
{/snippet}

<main class="page">
	<PageHeader title="Administration" />

	<Tabs {tabs} current={data.tab} label="Sections" />

	<section class="table-wrap">
		{#if data.tab === 'members'}
			<h2>Membres</h2>
			<table>
				<thead>
					<tr>
						<th>Surnom</th><th class="wide">E-mail</th><th class="num">Avis</th><th class="flag">
							<span class="sr-only">À traiter</span>
						</th><th><span class="sr-only">Ouvrir</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.members as m (m.id)}
						<tr>
							<td>
								{m.nickname}{#if m.deactivated}<span class="hint off">(désactivé)</span>{/if}
							</td>
							<td class="wide">{m.email}</td>
							<td class="num">{m.ratings}</td>
							<td class="flag">
								{#if m.access}<span class="dot" title={accessLabels[m.access]}>
										<span class="sr-only">{accessLabels[m.access]}</span>
									</span>{/if}
							</td>
							<td class="row-actions">{@render open(`/admin/members/${m.id}`, m.nickname)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
			<ListCount count={rows} one={words.members[0]} many={words.members[1]} />

			<h2>Invités</h2>
			{#if data.guests.length}
				<table>
					<thead>
						<tr>
							<th>Surnom</th><th class="num">Avis</th><th><span class="sr-only">Ouvrir</span></th>
						</tr>
					</thead>
					<tbody>
						{#each data.guests as g (g.id)}
							<tr>
								<td>{g.nickname}</td>
								<td class="num">{g.ratings}</td>
								<td class="row-actions">{@render open(`/admin/members/${g.id}`, g.nickname)}</td>
							</tr>
						{/each}
					</tbody>
				</table>
				<ListCount count={data.guests.length} one="invité" many="invités" />
			{:else}
				<EmptyState>
					Aucun invité pour l’instant. On les invite depuis la page d’une visite.
				</EmptyState>
			{/if}
		{:else if data.tab === 'restaurants'}
			<form
				class="refresh"
				method="POST"
				action="?/locate&tab=restaurants"
				use:enhance={() => {
					locating = true;
					return async ({ update }) => {
						await update();
						locating = false;
					};
				}}
			>
				<Button variant="secondary" class={locating ? 'progress' : undefined} disabled={locating}>
					{locating ? 'Recherche des adresses…' : 'Rafraîchir la carte'}
				</Button>
				<p class="hint" role="status">{form?.placement ? placementText(form.placement) : ''}</p>
			</form>
			<table>
				<thead>
					<tr>
						<th>Nom</th><th class="wide">Adresse</th><th class="num">Visites</th><th class="flag">
							<span class="sr-only">À traiter</span>
						</th><th><span class="sr-only">Ouvrir</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.restaurants as r (r.id)}
						<tr>
							<td>{r.name}</td>
							<td class="wide">{r.address ?? 'Non renseignée'}</td>
							<td class="num">{r.visits}</td>
							<td class="flag">
								{#if r.todo}<span class="dot" title={restaurantTodoLabels[r.todo]}>
										<span class="sr-only">{restaurantTodoLabels[r.todo]}</span>
									</span>{/if}
							</td>
							<td class="row-actions">
								{@render open(`/restaurants/${r.id}`, r.name)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if data.tab === 'visits'}
			<table>
				<thead>
					<tr>
						<th class="date">Date</th><th class="wide">Restaurant</th><th class="status">
							Statut
						</th><th class="wide">Créée par</th>
						<th class="num">Avis</th><th><span class="sr-only">Ouvrir</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.visits as v (v.id)}
						{@const label = `${v.restaurant}, ${shortDate(v.date)}`}
						<tr>
							<td>{shortDate(v.date)}</td>
							<td class="wide">{v.restaurant}</td>
							<td>{statusLabels[v.status]}</td>
							<td class="wide">{v.creator}</td>
							<td class="num">{v.expected ? `${v.ratings} / ${v.expected}` : v.ratings}</td>
							<td class="row-actions">
								{@render open(`/visits/${v.id}`, label)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if data.tab === 'suggestions'}
			<table>
				<thead>
					<tr>
						<th class="date">Date</th><th>Restaurant</th><th class="wide">Adresse</th>
						<th><span class="sr-only">Actions</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.suggestions as s (s.id)}
						<tr>
							<td>{shortDate(s.date)}</td>
							<td>{s.name}</td>
							<td class="wide">{s.address}</td>
							<td class="row-actions">{@render open(`/admin/suggestions/${s.id}`, s.name)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<table>
				<thead>
					<tr>
						<th class="date">Date</th><th class="wide">Restaurant</th><th>Membre</th><th
							class="num wide"
						>
							Moyenne
						</th><th><span class="sr-only">Ouvrir</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.ratings as r (r.id)}
						{@const label = `l’avis de ${r.member} (${r.restaurant})`}
						<tr>
							<td>{shortDate(r.date)}</td>
							<td class="wide">{r.restaurant}</td>
							<td>{r.member}</td>
							<td class="num wide">{formatScore(r.average)}</td>
							<td class="row-actions">
								{@render open(`/admin/ratings/${r.id}`, label)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
		{#if data.tab !== 'members'}
			<ListCount count={rows} one={words[data.tab][0]} many={words[data.tab][1]} />
		{/if}
	</section>
</main>

<style>
	.refresh {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
		margin-bottom: var(--space-3);
	}
	.refresh p {
		margin: 0;
	}
	/* Button to progress: while it works, a bar runs along its bottom edge. */
	.refresh :global(.progress) {
		position: relative;
		overflow: hidden;
	}
	.refresh :global(.progress)::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 3px;
		background: var(--accent);
		transform-origin: left;
		animation: progress 1.2s ease-in-out infinite;
	}
	@keyframes progress {
		from {
			transform: translateX(-100%) scaleX(0.4);
		}
		to {
			transform: translateX(100%) scaleX(0.4);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.refresh :global(.progress)::after {
			animation: none;
			opacity: 0.4;
		}
	}
	/* Members and guests: two lists in one tab, spaced like page blocks. */
	h2:not(:first-child) {
		margin-top: calc(var(--space-5) - var(--space-3));
	}
	/* Phones: secondary columns and tab counts hidden, long names cut with « … ». */
	@media (max-width: 47.99rem) {
		.wide {
			display: none;
		}
		table {
			table-layout: fixed;
		}
		/* Fixed layout: narrow columns get a width, the rest share what's left. */
		th.num {
			width: 3.75rem;
		}
		th.date {
			width: 5.75rem;
		}
		th.status {
			width: 5.5rem;
		}
		th.flag {
			width: 1.75rem;
		}
		th:last-child {
			width: var(--tap);
		}
		/* Every cell on one line, cut with « … », so columns never overlap. */
		th,
		td {
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
	}
	table {
		width: 100%;
		border-collapse: separate; /* collapsed borders ignore the radius */
		border-spacing: 0;
		overflow: hidden;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius-lg);
	}
	th,
	td {
		text-align: left;
		padding: var(--space-1) var(--space-2);
		border-bottom: 1px solid var(--line);
		white-space: nowrap;
	}
	th {
		font-size: var(--text-sm);
		color: var(--muted);
		font-weight: 600;
		background: var(--panel);
	}
	th:first-child,
	td:first-child {
		padding-left: var(--space-3);
	}
	tbody tr:last-child td {
		border-bottom: 0;
	}
	.num {
		text-align: right;
	}
	.row-actions {
		width: 1%; /* shrink to the icons */
		text-align: right;
		padding-right: var(--space-1);
	}
	.off {
		margin-left: var(--space-1);
	}
	/* Access to add in MEMBER_EMAILS, same dot as on the gear. */
	.flag {
		width: 1.75rem;
		padding-inline: 0;
		text-align: center;
	}
	.dot {
		display: inline-block;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--accent);
	}
</style>
