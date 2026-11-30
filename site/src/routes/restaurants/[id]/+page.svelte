<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDate, statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let r = $derived(data.restaurant);
	let confirmDelete = $state(false);
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{r.name}</h1>
			<a class="button secondary" href="/restaurants/{r.id}/edit">Modifier</a>
		</div>
		{#if r.address}<p>{r.address}</p>{/if}
		{#if r.website}
			<a href={r.website} rel="noopener noreferrer" target="_blank">Site web ↗</a>
		{/if}
	</header>

	<section>
		<h2>Visites ({data.visits.length})</h2>
		{#if data.visits.length}
			<ul class="cards">
				{#each data.visits as v (v.id)}
					<li>
						<a class="card" href="/visits/{v.id}">
							<strong>{formatDate(v.date)}</strong>
							<span class="hint">{v.reviews} critique{v.reviews === 1 ? '' : 's'}</span>
							<span class={['badge', v.status === 'open' && 'accent']}>
								{statusLabels[v.status]}
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Pas encore visité.</p>
		{/if}
	</section>

	{#if data.deletable}
		<section>
			<h2>Gestion</h2>
			{#if form?.error}<p class="error">{form.error}</p>{/if}
			<div class="actions">
				{#if confirmDelete}
					<form method="POST" action="?/delete" use:enhance>
						<button class="danger">Confirmer la suppression</button>
					</form>
					<button class="secondary" onclick={() => (confirmDelete = false)}>Annuler</button>
				{:else}
					<button class="secondary" onclick={() => (confirmDelete = true)}>
						Supprimer le restaurant
					</button>
				{/if}
			</div>
			<p class="hint">Réservé aux admins, tant qu’aucune visite n’y est liée.</p>
		</section>
	{/if}
</main>
