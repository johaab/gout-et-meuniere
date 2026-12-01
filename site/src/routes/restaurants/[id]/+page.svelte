<script lang="ts">
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import { formatDate, mapsUrl, statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let r = $derived(data.restaurant);
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{r.name}</h1>
			<div class="icon-actions">
				{#if r.website}
					<a
						class="icon-button"
						href={r.website}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Site web de {r.name}"
						title="Site web"><Icon name="globe" /></a
					>
				{/if}
				<EditLink href="/restaurants/{r.id}/edit" label={r.name} />
				{#if data.deletable}
					<DeleteButton action="?/delete" id={r.id} label={r.name} />
				{/if}
			</div>
		</div>
		{#if r.address}
			<a
				href={mapsUrl(r.address)}
				target="_blank"
				rel="noopener noreferrer"
				title="Voir sur Google Maps">{r.address}</a
			>
		{/if}
	</header>
	{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}

	<section>
		<h2>Visites ({data.visits.length})</h2>
		{#if data.visits.length}
			<ul class="cards">
				{#each data.visits as v (v.id)}
					<li>
						<a class="card" href="/visits/{v.id}">
							<strong>{formatDate(v.date)}</strong>
							<span class="hint">{v.ratings} avis</span>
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
</main>
