<script lang="ts">
	// Two or three views of the same page, kept in the URL (?view=). The pill glides:
	// its front edge leaves first, the back edge catches up.
	let {
		views,
		current,
		label
	}: { views: { id: string; label: string }[]; current: string; label: string } = $props();

	const index = $derived(
		Math.max(
			0,
			views.findIndex((v) => v.id === current)
		)
	);
	let forward = $state(true);
	let last = 0;
	$effect.pre(() => {
		forward = index >= last;
		last = index;
	});
</script>

<nav aria-label={label} style="--count: {views.length}; --index: {index}" class:forward>
	<span class="pill" aria-hidden="true"></span>
	{#each views as v (v.id)}
		<a
			href="?view={v.id}"
			aria-current={v.id === current ? 'page' : undefined}
			data-sveltekit-noscroll
			data-sveltekit-replacestate
		>
			{v.label}
		</a>
	{/each}
</nav>

<style>
	nav {
		position: relative;
		display: inline-grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		padding: 3px;
		border: 1px solid var(--line-strong);
		border-radius: var(--radius);
		background: var(--surface);
	}
	a {
		position: relative; /* above the pill */
		display: grid;
		place-items: center;
		min-height: calc(var(--tap) - 8px);
		padding: 0 var(--space-3);
		border-radius: calc(var(--radius) - 3px);
		color: var(--ink);
		text-decoration: none;
		font-weight: 500;
		transition: color 0.2s;
	}
	a[aria-current='page'] {
		color: var(--accent-ink);
	}
	/* Pill edges as insets, in item widths: the leading edge moves fast, the trailing one slower. */
	.pill {
		--step: calc((100% - 6px) / var(--count));
		position: absolute;
		top: 3px;
		bottom: 3px;
		left: calc(3px + var(--index) * var(--step));
		right: calc(3px + (var(--count) - var(--index) - 1) * var(--step));
		border-radius: calc(var(--radius) - 3px);
		background: var(--accent);
		transition:
			left 0.18s cubic-bezier(0.3, 0, 0.2, 1),
			right 0.3s cubic-bezier(0.3, 0, 0.2, 1) 0.06s;
	}
	.forward .pill {
		transition:
			left 0.3s cubic-bezier(0.3, 0, 0.2, 1) 0.06s,
			right 0.18s cubic-bezier(0.3, 0, 0.2, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.pill,
		.forward .pill {
			transition: none;
		}
	}
</style>
