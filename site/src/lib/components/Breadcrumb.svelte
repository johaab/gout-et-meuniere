<script lang="ts">
	import { tick } from 'svelte';
	import type { Crumb } from '#lib/crumbs.js';

	// Full trail when it fits. Otherwise, from 3 levels, "… › current page", where "…" leads to
	// the previous step (with 2 levels the parent stays). The current page's name is cut last. Decided by measuring, never by counting
	// crumbs, so any new page works.
	let { crumbs }: { crumbs: Crumb[] } = $props();

	let collapsed = $state(false);
	let measuring = $state(false); // natural widths: nothing shrinks while measuring
	let current = $derived(crumbs.at(-1));
	let previous = $derived(crumbs.at(-2));
	let shown = $derived(collapsed ? crumbs.slice(-1) : crumbs);

	function fit(list: HTMLElement) {
		void crumbs; // measure again when the page changes
		const measure = async () => {
			collapsed = false;
			measuring = true;
			await tick();
			const tooLong = list.scrollWidth > list.clientWidth;
			measuring = false;
			collapsed = crumbs.length > 2 && tooLong;
		};
		// Watch the space the header gives us (fixed by layout), not the list's own width,
		// which changes when it collapses.
		const observer = new ResizeObserver(() => measure());
		observer.observe(list.parentElement!);
		measure();
		document.fonts.ready.then(measure); // the web font changes the widths
		return () => observer.disconnect();
	}
</script>

<nav aria-label="Fil d’Ariane">
	<ol class={[measuring && 'measuring']} {@attach fit}>
		{#if collapsed && previous}
			<li class="shrink-never">
				<a href={previous.href} aria-label="Retour à {previous.label}" title={previous.label}>…</a>
			</li>
		{/if}
		{#each shown as crumb (crumb.href)}
			<li class={[crumb === current ? 'current' : 'shrink-never']}>
				{#if crumb === current}
					<span aria-current="page">{crumb.label}</span>
				{:else}
					<a href={crumb.href}>{crumb.label}</a>
				{/if}
			</li>
		{/each}
	</ol>
</nav>

<style>
	nav {
		flex: 1; /* takes all the room left in the header */
		min-width: 0;
	}
	ol {
		display: flex;
		align-items: center;
		list-style: none;
		margin: 0;
		padding: 0;
		overflow: hidden;
		white-space: nowrap;
		color: var(--muted);
	}
	li {
		display: flex;
		min-width: 0;
	}
	li::before {
		content: '›';
		padding: 0 var(--space-2);
	}
	.shrink-never,
	.measuring li {
		flex-shrink: 0;
	}
	/* Only the current page's name may be cut. */
	.current span {
		overflow: hidden;
		text-overflow: ellipsis;
		color: var(--ink);
	}
</style>
