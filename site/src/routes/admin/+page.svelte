<script lang="ts">
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let tabs = $derived([
		{ id: 'members', label: 'Membres', count: data.members.length },
		{ id: 'restaurants', label: 'Restaurants', count: data.restaurants.length },
		{ id: 'visits', label: 'Visites', count: data.visits.length },
		{ id: 'reviews', label: 'Critiques', count: data.reviews.length }
	]);
	const shortDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('fr-CH');
</script>

{#snippet open(href: string, label: string)}
	<a class="icon-button" {href} aria-label="Ouvrir {label}"><Icon name="open" /></a>
{/snippet}
{#snippet editLink(href: string, label: string)}
	<a class="icon-button" {href} aria-label="Modifier {label}"><Icon name="edit" /></a>
{/snippet}

<main class="page">
	<header class="page-header">
		<h1>Administration</h1>
	</header>

	<nav class="tabs" aria-label="Sections">
		{#each tabs as t (t.id)}
			<a href="?tab={t.id}" aria-current={data.tab === t.id ? 'page' : undefined}>
				{t.label} <span class="hint">{t.count}</span>
			</a>
		{/each}
	</nav>

	{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}

	<section class="table-wrap">
		{#if data.tab === 'members'}
			<table>
				<thead>
					<tr><th>Surnom</th><th>E-mail</th><th class="num">Critiques</th><th></th></tr>
				</thead>
				<tbody>
					{#each data.members as m (m.id)}
						<tr>
							<td>{m.nickname}</td>
							<td>{m.email}</td>
							<td class="num">{m.reviews}</td>
							<td class="row-actions">{@render open(`/admin/critics/${m.id}`, m.nickname)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if data.tab === 'restaurants'}
			<table>
				<thead>
					<tr><th>Nom</th><th>Adresse</th><th class="num">Visites</th><th></th></tr>
				</thead>
				<tbody>
					{#each data.restaurants as r (r.id)}
						<tr>
							<td>{r.name}</td>
							<td>{r.address ?? 'Non renseignée'}</td>
							<td class="num">{r.visits}</td>
							<td class="row-actions">
								{@render open(`/restaurants/${r.id}`, r.name)}
								{@render editLink(`/restaurants/${r.id}/edit`, r.name)}
								{#if r.visits === 0}
									<DeleteButton action="?/deleteRestaurant" id={r.id} label={r.name} />
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if data.tab === 'visits'}
			<table>
				<thead>
					<tr>
						<th>Date</th><th>Restaurant</th><th>Statut</th><th>Créée par</th>
						<th class="num">Critiques</th><th></th>
					</tr>
				</thead>
				<tbody>
					{#each data.visits as v (v.id)}
						{@const label = `${v.restaurant}, ${shortDate(v.date)}`}
						<tr>
							<td>{shortDate(v.date)}</td>
							<td>{v.restaurant}</td>
							<td>{statusLabels[v.status]}</td>
							<td>{v.creator}</td>
							<td class="num">{v.reviews}</td>
							<td class="row-actions">
								{@render open(`/visits/${v.id}`, label)}
								{#if v.editable}{@render editLink(`/visits/${v.id}/edit`, label)}{/if}
								{#if v.reviews === 0}
									<DeleteButton action="?/deleteVisit" id={v.id} {label} />
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<table>
				<thead>
					<tr
						><th>Date</th><th>Restaurant</th><th>Membre</th><th class="num">Moyenne</th><th
						></th></tr
					>
				</thead>
				<tbody>
					{#each data.reviews as r (r.id)}
						{@const label = `la critique de ${r.critic} (${r.restaurant})`}
						<tr>
							<td>{shortDate(r.date)}</td>
							<td>{r.restaurant}</td>
							<td>{r.critic}</td>
							<td class="num">{r.average}</td>
							<td class="row-actions">
								{@render open(`/visits/${r.visitId}`, label)}
								<DeleteButton action="?/deleteReview" id={r.id} {label} />
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</section>
</main>

<style>
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		border-bottom: 1px solid var(--line);
	}
	.tabs a {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--tap);
		padding: 0 var(--space-3);
		text-decoration: none;
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
	}
	.tabs a[aria-current='page'] {
		color: var(--accent);
		border-bottom-color: var(--accent);
		font-weight: 600;
	}
	.table-wrap {
		overflow-x: auto;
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
		padding: var(--space-1) var(--space-3);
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
