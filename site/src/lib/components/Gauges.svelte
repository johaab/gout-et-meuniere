<script lang="ts">
	import { factLabels, returnLabel, scoreLabels, formatScore } from '#lib/labels.js';

	// One gauge per criterion, out of 5. Price and origin, scored by the site, come last, set apart.
	let { criteria }: { criteria: { key: string; average: number }[] } = $props();
	const label = (key: string) =>
		key === 'price' || key === 'origin'
			? factLabels[key]
			: key === 'return'
				? returnLabel
				: scoreLabels[key as keyof typeof scoreLabels].label;
</script>

<dl class="criteria">
	{#each criteria as c (c.key)}
		<div class="criterion" class:fact={c.key === 'price' || c.key === 'origin'}>
			<dt>{label(c.key)}</dt>
			<dd class="bar" style:--share={c.average / 5} aria-hidden="true"></dd>
			<dd class="value">{formatScore(c.average)}</dd>
		</div>
	{/each}
</dl>

<style>
	/* Label, gauge, value; on phones the gauge gets its own full-width row. */
	.criteria {
		display: grid;
		grid-template-columns: max-content 1fr 3ch;
		gap: var(--space-2) var(--space-3);
		margin-block: var(--space-2);
	}
	.criterion {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: center;
	}
	.criteria dd {
		margin: 0;
	}
	/* Price and origin, scored by the site: apart from the tasters' notes. */
	.criterion:not(.fact) + .fact {
		padding-top: var(--space-2);
		border-top: 1px solid var(--line);
	}
	.criteria .value {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.bar {
		height: 0.375rem;
		border-radius: 1rem;
		background: linear-gradient(
			to right,
			var(--accent) calc(var(--share) * 100%),
			var(--line-strong) 0
		);
	}
	@media (max-width: 30rem) {
		.criteria {
			grid-template-columns: 1fr 3ch;
			row-gap: var(--space-3);
		}
		.criterion {
			row-gap: var(--space-1);
		}
		.criterion .bar {
			grid-row: 2;
			grid-column: 1 / -1;
		}
	}
</style>
