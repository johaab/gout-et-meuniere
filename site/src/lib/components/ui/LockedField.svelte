<script lang="ts">
	// A value set elsewhere, shown like a field that can't be edited. Goes inside a <dl>.
	let { label, value, hint }: { label: string; value: string; hint?: string } = $props();
</script>

<div class="locked">
	<dt>{label}</dt>
	<dd class="value">{value}</dd>
	{#if hint}<dd class="hint">{hint}</dd>{/if}
</div>

<style>
	.locked {
		display: grid;
		gap: var(--space-1);
		align-items: start;
	}
	dd {
		margin: 0;
	}
	.value {
		min-height: var(--tap);
		display: flex;
		align-items: center;
		padding-inline: 0.75rem;
		border: 1px dashed var(--line-strong);
		border-radius: var(--radius);
		background: var(--panel);
		color: var(--muted);
		overflow-wrap: anywhere;
	}
</style>
