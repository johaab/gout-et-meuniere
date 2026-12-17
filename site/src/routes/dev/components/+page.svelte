<script lang="ts">
	import Alert from '#lib/components/ui/Alert.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import EmptyState from '#lib/components/ui/EmptyState.svelte';
	import Facts from '#lib/components/ui/Facts.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import FishPlate from '#lib/components/ui/FishPlate.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { fishes } from '#lib/fish.js';

	const items = [
		{ id: 1, name: 'Brasserie de Montbenon', date: 'vendredi 4 décembre 2026' },
		{ id: 2, name: 'Café du Grütli', date: 'vendredi 27 novembre 2026' },
		{ id: 3, name: 'Le Raisin', date: 'vendredi 20 novembre 2026' }
	];
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<main class="page">
	<PageHeader title="Composants">
		{#snippet actions()}
			<IconButton icon="edit" label="Modifier" />
			<IconButton icon="trash" label="Supprimer" danger />
		{/snippet}
		<Facts facts={[{ text: 'Restaurant', strong: true }, { text: 'Date' }, { text: 'CHF 48' }]} />
		<p class="hint">PageHeader, with actions and Facts.</p>
	</PageHeader>

	<section>
		<h2>Button</h2>
		<div class="actions">
			<Button>Primaire</Button>
			<Button variant="secondary">Secondaire</Button>
			<Button variant="danger">Danger</Button>
			<Button href="/dev/components">Lien</Button>
		</div>
		<div class="actions">
			<IconButton icon="plus" label="Ajouter" />
			<IconButton icon="edit" label="Modifier" />
			<IconButton icon="trash" label="Supprimer" danger />
			<IconButton icon="plus" label="Ajouter" text="Avec texte" />
		</div>
	</section>

	<section>
		<h2>Badge, Alert, EmptyState</h2>
		<div class="actions"><Badge>Neutre</Badge><Badge tone="accent">Accent</Badge></div>
		<Alert>Deux réponses manquantes, elles sont marquées en rouge.</Alert>
		<EmptyState>Aucune visite pour l’instant.</EmptyState>
	</section>

	<section>
		<h2>Card, CardList</h2>
		<CardList {items} key={(i) => i.id}>
			{#snippet card(i)}
				<Card href="/dev/components">
					<strong>{i.name}</strong>
					<span class="hint">{i.date}</span>
					<Badge tone="accent">Ouverte</Badge>
				</Card>
			{/snippet}
		</CardList>
		<Card as="p" role="status">Une carte de message, sans lien.</Card>
		<CardList items={[] as number[]} key={(n) => n} empty="Liste vide : ce texte la remplace.">
			{#snippet card(n)}{n}{/snippet}
		</CardList>
	</section>

	<section>
		<h2>Field</h2>
		<form class="stack narrow-form" onsubmit={(e) => e.preventDefault()}>
			<Field label="Nom" hint="facultatif">
				{#snippet children(a)}<input name="a" {...a} />{/snippet}
			</Field>
			<Field label="Site web" error="Adresse web invalide.">
				{#snippet children(a)}<input name="b" value="pas une url" {...a} />{/snippet}
			</Field>
			<Field label="Restaurant">
				{#snippet children(a)}
					<select name="c" {...a}><option>Choisir…</option></select>
				{/snippet}
				{#snippet after()}<span class="hint">Un lien d’aide sous le champ.</span>{/snippet}
			</Field>
		</form>
	</section>

	<section>
		<h2>FishPlate</h2>
		<div class="fishes">
			{#each fishes as f (f.name)}
				<figure>
					<FishPlate name={f.name} ratio={f.ratio} sizes="12rem" />
					<figcaption class="hint">{f.name}</figcaption>
				</figure>
			{/each}
		</div>
	</section>
</main>

<style>
	.narrow-form {
		max-width: 28rem;
	}
	.fishes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: var(--space-3);
	}
	figure {
		margin: 0;
		display: grid;
		gap: var(--space-1);
	}
	.fishes :global(img) {
		width: 100%;
		height: auto;
	}
</style>
