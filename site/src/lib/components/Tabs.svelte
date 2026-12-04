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
		tabs: { id: string; label: string; short?: string }[];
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
