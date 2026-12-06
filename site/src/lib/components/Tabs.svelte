<script lang="ts">
	import { tick } from 'svelte';

	// Tabs on one line whatever their number: they share the width and shrink together,
	// with smaller text on phones. Tabs with a `short` name use it when the full names
	// don't fit (measured, never guessed), and a clean "…" cut is the last resort.
	let {
		tabs,
		current,
		label
	}: {
		tabs: { id: string; label: string; short?: string; count?: number }[]; // count: items to handle
		current: string;
		label: string;
	} = $props();

	let useShort = $state(false);
	let measuring = $state(false); // natural widths: nothing shrinks while measuring

	function fit(nav: HTMLElement) {
		const measure = async () => {
			useShort = false;
			measuring = true;
			await tick();
			const tooLong = nav.scrollWidth > nav.clientWidth;
			measuring = false;
			useShort = tooLong;
		};
		const observer = new ResizeObserver(() => measure());
		observer.observe(nav);
		document.fonts.ready.then(measure); // the web font changes the widths
		return () => observer.disconnect();
	}
</script>

<nav aria-label={label} class={[measuring && 'measuring']} {@attach fit}>
	{#each tabs as t (t.id)}
		<a href="?tab={t.id}" aria-current={t.id === current ? 'page' : undefined} title={t.label}>
			<span>{useShort ? (t.short ?? t.label) : t.label}</span>
			{#if t.count}<span class="count" class:dot={useShort} aria-hidden="true"
					>{useShort ? '' : t.count}</span
				><span class="sr-only">, {t.count} à traiter</span>{/if}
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
	.count {
		flex-shrink: 0;
		margin-left: var(--space-1);
		min-width: 1.1rem;
		height: 1.1rem;
		padding: 0 4px;
		box-sizing: border-box;
		display: grid;
		place-items: center;
		border-radius: 999px;
		background: var(--accent);
		color: var(--accent-ink);
		font-size: 0.7rem;
		font-weight: 700;
	}
	.count.dot {
		min-width: 0.5rem;
		height: 0.5rem;
		padding: 0;
		align-self: start;
		margin-top: 0.3rem;
	}
	.measuring a {
		flex-shrink: 0;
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
