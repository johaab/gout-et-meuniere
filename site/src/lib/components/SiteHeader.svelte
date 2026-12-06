<script lang="ts">
	import { tick } from 'svelte';
	import Breadcrumb from './Breadcrumb.svelte';
	import { page } from '$app/state';

	let {
		isAdmin,
		loggedIn,
		todo = 0
	}: { isAdmin: boolean; loggedIn: boolean; todo?: number } = $props(); // todo: items waiting for an admin

	const publicLinks = [
		{ href: '/', label: 'Accueil' },
		{ href: '/rankings', label: 'Perchomètre' },
		{ href: '/restaurants', label: 'Restaurants' }
	];
	const contact = { href: '/contact', label: 'Contact' };
	// Anonymous visitors: the login link goes to a protected page, so Access asks for the code.
	let links = $derived(
		loggedIn
			? [
					...publicLinks,
					{ href: '/visits', label: 'Visites' },
					{ href: '/me', label: 'Mon profil' },
					contact
				]
			: [...publicLinks, contact, { href: '/me', label: 'Se connecter' }]
	);

	// Inline menu only when it fits next to the brand (and a bit of breadcrumb), else the
	// burger. Measured, never decided by screen width alone, so adding a link can't break it.
	let compact = $state(false);
	function fit(header: HTMLElement) {
		void links; // measure again when the links change (login, admin)
		const measure = async () => {
			compact = false;
			await tick();
			const left = header.querySelector<HTMLElement>('.left')!;
			const brand = header.querySelector<HTMLElement>('.brand')!;
			const room = page.data.crumbs?.length ? 64 : 0; // at least "› …" of the breadcrumb
			compact = left.clientWidth < brand.scrollWidth + room;
		};
		const observer = new ResizeObserver(() => measure());
		observer.observe(header);
		measure();
		return () => observer.disconnect();
	}

	// <details> opens and closes without JavaScript; with JS we also close it on navigation.
	let open = $state(false);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

{#snippet linkList()}
	<ul>
		{#each links as link (link.href)}
			<li>
				<a
					href={link.href}
					aria-current={page.url.pathname === link.href ? 'page' : undefined}
					onclick={() => (open = false)}>{link.label}</a
				>
			</li>
		{/each}
	</ul>
{/snippet}

<header class={[compact && 'compact']} {@attach fit}>
	<div class="left">
		<!-- Phones with a breadcrumb: the short form leaves it more room. -->
		<a
			class={['brand', page.data.crumbs?.length && 'with-crumbs']}
			href="/"
			aria-label="Goût&amp;Meunière"
		>
			<span class="full" aria-hidden="true">Goût&amp;Meunière</span>
			<span class="short" aria-hidden="true">G&amp;M</span>
		</a>
		{#if page.data.crumbs?.length}<Breadcrumb crumbs={page.data.crumbs} />{/if}
	</div>
	<!-- Inline links when they fit, else burger + side drawer. -->
	<div class="right">
		<nav class="inline" aria-label="Menu principal">{@render linkList()}</nav>
		{#if isAdmin}
			<a
				class="admin"
				href="/admin"
				aria-label={todo ? `Administration, ${todo} à traiter` : 'Administration'}
				aria-current={page.url.pathname === '/admin' ? 'page' : undefined}
			>
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					<path
						fill="currentColor"
						d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"
					/>
				</svg>
				{#if todo}<span class="count" aria-hidden="true">{todo}</span>{/if}
			</a>
		{/if}
		<details bind:open>
			<summary aria-label="Menu">
				<span class="bars" aria-hidden="true"></span>
			</summary>
			<button class="backdrop" aria-hidden="true" tabindex="-1" onclick={() => (open = false)}
			></button>
			<nav class="drawer" aria-label="Menu principal">{@render linkList()}</nav>
		</details>
	</div>
</header>

<style>
	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--space-2) var(--space-3);
		border-bottom: 1px solid var(--line);
		background: var(--surface);
	}
	.right {
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}
	.admin {
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		border-radius: var(--radius);
		color: var(--ink);
	}
	.admin {
		position: relative;
	}
	.count {
		position: absolute;
		top: 4px;
		right: 2px;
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
		line-height: 1;
	}
	.admin:hover,
	.admin[aria-current='page'] {
		color: var(--accent);
	}
	.left {
		flex: 1;
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 0; /* lets long crumbs shrink instead of pushing the menu */
	}
	.brand {
		flex-shrink: 0;
		font-weight: 700;
		color: var(--accent);
	}
	.short {
		display: none;
	}
	/* Burger mode (phones, or not enough room): short brand when a breadcrumb is shown. */
	@media (max-width: 47.99rem) {
		.with-crumbs .full {
			display: none;
		}
		.with-crumbs .short {
			display: inline;
		}
	}
	.compact .with-crumbs .full {
		display: none;
	}
	.compact .with-crumbs .short {
		display: inline;
	}
	details {
		position: relative;
	}
	/* Burger icon: three bars drawn with one element and its shadows. */
	summary {
		position: relative;
		z-index: 30; /* stays clickable above the drawer, as its close button */
		list-style: none;
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		border-radius: var(--radius);
		cursor: pointer;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	.bars,
	.bars::before,
	.bars::after {
		display: block;
		width: 1.5rem;
		height: 2px;
		background: var(--ink);
		transition: transform 0.2s;
	}
	.bars {
		position: relative;
	}
	.bars::before,
	.bars::after {
		content: '';
		position: absolute;
	}
	.bars::before {
		top: -7px;
	}
	.bars::after {
		top: 7px;
	}
	details[open] .bars {
		background: transparent;
	}
	details[open] .bars::before {
		transform: translateY(7px) rotate(45deg);
	}
	details[open] .bars::after {
		transform: translateY(-7px) rotate(-45deg);
	}
	/* Side drawer from the right, full height. */
	.drawer {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 20;
		width: min(18rem, 85vw);
		padding-top: calc(var(--tap) + var(--space-4));
		background: var(--surface);
		border-left: 1px solid var(--line);
		box-shadow: -4px 0 24px var(--shadow);
		animation: slide-in 0.2s ease-out;
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 10;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: var(--backdrop);
		cursor: default;
	}
	@keyframes slide-in {
		from {
			transform: translateX(100%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.drawer {
			animation: none;
		}
	}
	ul {
		list-style: none;
		margin: 0;
		padding: var(--space-2) 0;
	}
	.inline {
		display: none;
	}
	.inline ul {
		display: flex;
		gap: var(--space-2);
		padding: 0;
	}
	.inline a {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-3);
	}
	/* Phones always use the burger (also before the page's script runs); wider screens
	   show the inline menu unless the measurement says it doesn't fit. */
	@media (min-width: 48rem) {
		header:not(.compact) .inline {
			display: block;
		}
		header:not(.compact) details {
			display: none;
		}
	}
	.drawer a {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-4);
		font-size: var(--text-lg);
	}
	nav a[aria-current='page'] {
		color: var(--accent);
		font-weight: 600;
	}
</style>
