<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate, formatScore, ratingCount } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const sections: { status: VisitStatus; title: string; empty: string }[] = [
		{ status: 'open', title: 'Ouvertes aux avis', empty: 'Aucune visite ouverte.' },
		{ status: 'closed', title: 'Terminées', empty: 'Aucune visite terminée.' }
	];
</script>

<main class="page">
	<PageHeader title="Nos visites">
		{#snippet actions()}
			<Button href="/visits/new">Ajouter une visite</Button>
		{/snippet}
	</PageHeader>

	{#each sections as section (section.status)}
		{@const visits = data.visits.filter((v) => v.status === section.status)}
		<section>
			<h2>{section.title}</h2>
			<CardList items={visits} key={(v) => v.id} empty={section.empty}>
				{#snippet card(v)}
					<Card href="/visits/{v.id}">
						<strong>{v.restaurant}</strong>
						<span class="hint">{formatDate(v.date)}</span>
						<span class="hint">
							{v.score !== null ? `${formatScore(v.score)} sur 5 · ` : ''}{ratingCount(
								v.ratings,
								v.expected
							)}{v.ratedByMe ? ' · dont le tien' : ''}
						</span>
						{#if v.canRate && !v.ratedByMe}
							<Badge tone="accent">Avis attendu</Badge>
						{/if}
					</Card>
				{/snippet}
			</CardList>
		</section>
	{/each}
	<ActionBar>
		<IconButton
			icon="plus"
			href="/visits/new"
			label="Ajouter une visite"
			text="Ajouter une visite"
		/>
	</ActionBar>
</main>
