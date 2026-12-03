<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Address from '#lib/components/Address.svelte';
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let s = $derived(data.suggestion);
</script>

{#snippet dismiss(bar: boolean)}
	<ConfirmIconButton
		icon="trash"
		action="?/dismiss"
		label="Écarter la suggestion"
		question="Écarter la suggestion « {s.name} » ?"
		detail="Elle sera supprimée."
		confirmLabel="Écarter"
		danger
		text={bar ? 'Écarter' : undefined}
	/>
{/snippet}

<main class="page narrow">
	<header class="page-header">
		<div class="title-row">
			<h1>{s.name}</h1>
			<div class="icon-actions wide-only">{@render dismiss(false)}</div>
		</div>
		<p class="hint">Suggéré le {formatDate(s.date)}</p>
	</header>

	<dl class="card">
		<dt>Adresse</dt>
		<dd><Address address={s.address} /></dd>
		<dt>Site web</dt>
		<dd>
			{#if s.website}<a href={s.website} target="_blank" rel="noopener noreferrer">{s.website}</a
				>{:else}Non renseigné{/if}
		</dd>
		<dt>Message</dt>
		<dd>{s.message ?? 'Aucun'}</dd>
	</dl>

	<p class="hint">
		Pour l’ajouter, crée la fiche à partir de la suggestion. Tu pourras corriger chaque champ avant
		d’enregistrer, et la suggestion disparaîtra ensuite.
	</p>
	<a class="button wide-only" href={data.createUrl}>Créer la fiche</a>

	<ActionBar>
		<a class="icon-button" href={data.createUrl}><span>Créer la fiche</span></a>
		{@render dismiss(true)}
	</ActionBar>
</main>

<style>
	dl {
		grid-template-columns: max-content 1fr;
		gap: var(--space-2) var(--space-3);
		margin: 0;
	}
	dt {
		color: var(--muted);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
</style>
