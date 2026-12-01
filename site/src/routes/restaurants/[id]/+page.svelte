<script lang="ts">
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import { formatDate, statusLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let r = $derived(data.restaurant);
</script>

<main class="page">
	<header class="page-header">
		<div class="title-row">
			<h1>{r.name}</h1>
			<div class="icon-actions">
				<EditLink href="/restaurants/{r.id}/edit" label={r.name} />
				{#if data.deletable}
					<DeleteButton action="?/delete" id={r.id} label={r.name} />
				{/if}
			</div>
		</div>
		{#if r.address}<p>{r.address}</p>{/if}
		{#if r.website}
			<a href={r.website} rel="noopener noreferrer" target="_blank">Site web ↗</a>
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
</main>
