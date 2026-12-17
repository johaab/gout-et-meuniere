<script lang="ts">
	import StatusBadge from './StatusBadge.svelte';
	import Card from './ui/Card.svelte';
	import CardList from './ui/CardList.svelte';
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate } from '#lib/labels.js';

	let {
		visits
	}: { visits: { id: number; restaurant: string; date: string; status: VisitStatus }[] } = $props();
</script>

<CardList items={visits} key={(v) => v.id} empty="Aucune visite créée.">
	{#snippet card(v)}
		<Card href="/visits/{v.id}">
			<strong>{v.restaurant}</strong>
			<span class="hint">{formatDate(v.date)}</span>
			<StatusBadge status={v.status} />
		</Card>
	{/snippet}
</CardList>
