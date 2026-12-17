<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import DeleteButton from '#lib/components/DeleteButton.svelte';
	import EditLink from '#lib/components/EditLink.svelte';
	import RatingFields from '#lib/components/RatingFields.svelte';
	import Facts from '#lib/components/ui/Facts.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let r = $derived(data.rating);
	let label = $derived(`l’avis de ${r.author}`);
</script>

{#snippet pageActions(bar: boolean)}
	{#if r.editable}<EditLink
			href="/visits/{r.visit.id}/rating"
			{label}
			text={bar ? 'Modifier' : undefined}
		/>{/if}
	<DeleteButton action="?/delete" {label} text={bar ? 'Supprimer' : undefined} />
{/snippet}

<main class="page">
	<PageHeader title="Avis de {r.author}">
		{#snippet actions()}{@render pageActions(false)}{/snippet}
		<Facts
			facts={[
				{ text: r.visit.restaurant, href: `/visits/${r.visit.id}` },
				{ text: formatDate(r.visit.date) }
			]}
		/>
	</PageHeader>

	<RatingFields
		values={r.values}
		destinyAnswers={data.destinyAnswers}
		friesApply={r.friesApply}
		readonly
	/>
	<ActionBar>{@render pageActions(true)}</ActionBar>
</main>
