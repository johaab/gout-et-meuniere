<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import VisitCard from '#lib/components/VisitCard.svelte';
	import CardList from '#lib/components/ui/CardList.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import type { VisitStatus } from '#lib/enums.js';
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
					<VisitCard {v} />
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
