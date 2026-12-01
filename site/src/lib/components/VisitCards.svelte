<script lang="ts">
	import StatusBadge from './StatusBadge.svelte';
	import type { VisitStatus } from '#lib/enums.js';
	import { formatDate } from '#lib/labels.js';

	let {
		visits
	}: { visits: { id: number; restaurant: string; date: string; status: VisitStatus }[] } = $props();
</script>

{#if visits.length}
	<ul class="cards">
		{#each visits as v (v.id)}
			<li>
				<a class="card" href="/visits/{v.id}">
					<strong>{v.restaurant}</strong>
					<span class="hint">{formatDate(v.date)}</span>
					<StatusBadge status={v.status} />
				</a>
			</li>
		{/each}
	</ul>
{:else}
	<p class="hint">Aucune visite créée.</p>
{/if}
