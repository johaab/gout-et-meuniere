<script lang="ts">
	// Tabs on one line whatever their number: they share the width and shrink together,
	// with smaller text on phones and a clean "…" cut if a label still doesn't fit.
	let {
		tabs,
		current,
		label
	}: { tabs: { id: string; label: string }[]; current: string; label: string } = $props();
</script>

<nav aria-label={label}>
	{#each tabs as t (t.id)}
		<a href="?tab={t.id}" aria-current={t.id === current ? 'page' : undefined} title={t.label}>
			<span>{t.label}</span>
		</a>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		border-bottom: 1px solid var(--line);
	}
	a {
		flex: 1 1 auto;
		min-width: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: var(--tap);
		padding: 0 var(--space-2);
		border-bottom: 2px solid transparent;
		margin-bottom: -1px;
		white-space: nowrap;
	}
	span {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	a[aria-current='page'] {
		color: var(--accent);
		border-bottom-color: var(--accent);
		font-weight: 600;
	}
	@media (max-width: 47.99rem) {
		a {
			padding: 0 var(--space-1);
			font-size: var(--text-sm);
		}
	}
</style>
