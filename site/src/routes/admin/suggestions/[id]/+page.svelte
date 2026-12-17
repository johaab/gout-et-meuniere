<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import ConfirmIconButton from '#lib/components/ConfirmIconButton.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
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
	<PageHeader title="Nouvelle suggestion">
		{#snippet actions()}{@render dismiss(false)}{/snippet}
	</PageHeader>

	<Card as="dl">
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
	</Card>

	<p class="hint">Suggéré le {formatDate(s.date)}</p>
	<Button class="wide-only" href={data.createUrl}>Créer la fiche</Button>

	<ActionBar>
		<IconButton icon="check" href={data.createUrl} label="Créer la fiche" text="Créer la fiche" />
		{@render dismiss(true)}
	</ActionBar>
</main>

<style>
	main > :global(dl) {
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
