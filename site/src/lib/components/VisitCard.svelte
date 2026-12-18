<script lang="ts">
	import Badge from './ui/Badge.svelte';
	import Card from './ui/Card.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate, formatScore, ratingCount } from '#lib/labels.js';

	// One visit: restaurant and date (or the date alone on the restaurant's page), its score once
	// closed, the avis count, and whether the viewer's avis is awaited.
	let {
		v
	}: {
		v: {
			id: number;
			date: string;
			status: VisitStatus;
			restaurant?: string;
			score: number | null;
			ratings: number;
			expected: number;
			ratedByMe: boolean;
			canRate: boolean;
		};
	} = $props();
</script>

<Card href="/visits/{v.id}">
	{#if v.restaurant}
		<strong>{v.restaurant}</strong>
		<span class="hint">{formatDate(v.date)}</span>
	{:else}
		<strong>{formatDate(v.date)}</strong>
	{/if}
	<span class="hint">
		{v.score !== null ? `${formatScore(v.score)} sur 5 · ` : ''}{ratingCount(
			v.ratings,
			v.expected
		)}{v.ratedByMe ? ' · dont le tien' : ''}
	</span>
	{#if v.canRate && !v.ratedByMe}
		<Badge tone="accent">Avis attendu</Badge>
	{:else if !v.restaurant && v.status === 'open'}
		<StatusBadge status={v.status} />
	{/if}
</Card>
