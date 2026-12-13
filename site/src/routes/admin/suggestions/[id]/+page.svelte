<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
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
		label="Supprimer la suggestion"
		question="Supprimer la suggestion « {s.name} » ?"
		detail="Elle sera supprimée."
		confirmLabel="Supprimer"
		danger
		text={bar ? 'Supprimer' : undefined}
	/>
{/snippet}

<main class="page narrow">
	<header class="page-header">
		<div class="title-row">
			<h1>Nouvelle suggestion</h1>
			<div class="icon-actions wide-only">{@render dismiss(false)}</div>
		</div>
	</header>

	<dl class="card">
		<dt>Nom</dt>
		<dd>{s.name}</dd>
		<dt>Adresse</dt>
		<dd>{s.address}</dd>
		<dt>Site web</dt>
		<dd>
			{#if s.website}<a href={s.website} target="_blank" rel="noopener noreferrer">
					{s.website}
				</a>{:else}Non renseigné{/if}
		</dd>
		<dt>Message</dt>
		<dd>{s.message ?? 'Aucun'}</dd>
	</dl>

	<p class="hint">Suggéré le {formatDate(s.date)}</p>
	<a class="button wide-only" href={data.createUrl}>Créer la fiche</a>

	<ActionBar>
		<a class="icon-button" href={data.createUrl}>
			<Icon name="check" /><span>Créer la fiche</span>
		</a>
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
