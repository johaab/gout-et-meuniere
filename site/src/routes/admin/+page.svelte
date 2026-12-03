<script lang="ts">
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import ListCount from '#lib/components/ListCount.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const tabs = [
		{ id: 'members', label: 'Membres' },
		{ id: 'restaurants', label: 'Restaurants' },
		{ id: 'visits', label: 'Visites' },
		{ id: 'ratings', label: 'Avis' },
		{ id: 'suggestions', label: 'Suggestions' }
	];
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
	const shortDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CH');
</script>

{#snippet open(href: string, label: string)}
	<a class="icon-button" {href} aria-label="Ouvrir {label}"><Icon name="open" /></a>
{/snippet}

<main class="page">
	<header class="page-header">
		<h1>Administration</h1>
	</header>

	<nav class="tabs" aria-label="Sections">
		{#each tabs as t (t.id)}
			<a href="?tab={t.id}" aria-current={data.tab === t.id ? 'page' : undefined}>
				{t.label}
			</a>
		{/each}
	</nav>

	<section class="table-wrap">
		{#if data.tab === 'members'}
			<table>
				<thead>
					<tr
						><th>Surnom</th><th class="wide">E-mail</th><th class="num">Avis</th><th
							><span class="sr-only">Ouvrir</span></th
						></tr
					>
				</thead>
				<tbody>
					{#each data.members as m (m.id)}
						<tr>
							<td>{m.nickname}</td>
							<td class="wide">{m.email}</td>
							<td class="num">{m.ratings}</td>
							<td class="row-actions">{@render open(`/admin/members/${m.id}`, m.nickname)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if data.tab === 'restaurants'}
			<table>
				<thead>
					<tr
						><th>Nom</th><th class="wide">Adresse</th><th class="num">Visites</th><th
							><span class="sr-only">Ouvrir</span></th
						></tr
					>
				</thead>
				<tbody>
					{#each data.restaurants as r (r.id)}
						<tr>
							<td>{r.name}</td>
							<td class="wide">{r.address ?? 'Non renseignée'}</td>
							<td class="num">{r.visits}</td>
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
						<th class="date">Date</th><th class="wide">Restaurant</th><th class="status">Statut</th
						><th class="wide">Créée par</th>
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
						<th class="date">Date</th><th>Restaurant</th><th class="wide">Lieu</th>
						<th><span class="sr-only">Actions</span></th>
					</tr>
				</thead>
				<tbody>
					{#each data.suggestions as s (s.id)}
						<tr>
							<td>{shortDate(s.date)}</td>
							<td title={s.message ?? undefined}>{s.name}</td>
							<td class="wide">{s.place ?? ''}</td>
							<td class="row-actions">
								<a
									class="icon-button"
									href="/restaurants/new?{new URLSearchParams({
										name: s.name,
										address: s.place ?? '',
										website: s.website ?? '',
										suggestion: String(s.id)
									})}"
									aria-label="Créer la fiche de {s.name}"
									title="Créer la fiche"><Icon name="plus" /></a
								>
								<ConfirmIconButton
									icon="trash"
									action="?/dismissSuggestion"
									fields={{ id: s.id }}
									label="Écarter {s.name}"
									question="Écarter la suggestion « {s.name} » ?"
									confirmLabel="Écarter"
									danger
								/>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<table>
				<thead>
					<tr
						><th class="date">Date</th><th class="wide">Restaurant</th><th>Membre</th><th
							class="num wide">Moyenne</th
						><th><span class="sr-only">Ouvrir</span></th></tr
					>
				</thead>
				<tbody>
					{#each data.ratings as r (r.id)}
						{@const label = `l’avis de ${r.member} (${r.restaurant})`}
						<tr>
							<td>{shortDate(r.date)}</td>
							<td class="wide">{r.restaurant}</td>
							<td>{r.member}</td>
							<td class="num wide">{r.average}</td>
							<td class="row-actions">
								{@render open(`/admin/ratings/${r.id}`, label)}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
		<ListCount count={rows} one={words[data.tab][0]} many={words[data.tab][1]} />
	</section>
</main>

<style>
	.tabs {
		display: flex;
		flex-wrap: nowrap;
		gap: 0;
		border-bottom: 1px solid var(--line);
	}
	.tabs a {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--tap);
		padding: 0 var(--space-2);
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
	}
	.tabs a[aria-current='page'] {
		color: var(--accent);
		border-bottom-color: var(--accent);
		font-weight: 600;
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
		border-collapse: collapse;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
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
</style>
