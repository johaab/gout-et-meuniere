<script lang="ts">
	import { page } from '$app/state';

	let { isAdmin, loggedIn }: { isAdmin: boolean; loggedIn: boolean } = $props();

	const publicLinks = [
		{ href: '/', label: 'Accueil' },
		{ href: '/rankings', label: 'Le Perchomètre' }
	];
	const contact = { href: '/contact', label: 'Contact' };
	// Anonymous visitors: the login link goes to a protected page, so Access asks for the code.
	let links = $derived(
		loggedIn
			? [
					...publicLinks,
					{ href: '/visits', label: 'Visites' },
					{ href: '/restaurants', label: 'Restaurants' },
					{ href: '/me', label: 'Mon profil' },
					contact
				]
			: [...publicLinks, contact, { href: '/me', label: 'Se connecter' }]
	);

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

<header>
	<div class="left">
		<a class="brand" href="/">Goût&amp;Meunière</a>
		{#if page.data.crumbs?.length}
			<nav class="crumbs" aria-label="Fil d’Ariane">
				<ol>
					{#each page.data.crumbs as crumb, i (crumb.href)}
						{#if i === page.data.crumbs.length - 1 && i > 1}
							<!-- Phones, 3+ levels: "…" stands for the hidden steps and leads to the previous one. -->
							<li class="ellipsis">
								<a
									href={page.data.crumbs[i - 1].href}
									aria-label="Retour à {page.data.crumbs[i - 1].label}"
									title={page.data.crumbs[i - 1].label}>…</a
								>
							</li>
						{/if}
						<li>
							{#if i === page.data.crumbs.length - 1}
								<span aria-current="page">{crumb.label}</span>
							{:else}
								<a href={crumb.href}>{crumb.label}</a>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
	</div>
	<!-- Wide screens: inline links. Narrow screens: burger + side drawer. -->
	<div class="right">
		<nav class="inline" aria-label="Menu principal">{@render linkList()}</nav>
		{#if isAdmin}
			<a
				class="admin"
				href="/admin"
				aria-label="Administration"
				aria-current={page.url.pathname === '/admin' ? 'page' : undefined}
			>
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					<path
						fill="currentColor"
						d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"
					/>
				</svg>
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
	.crumbs {
		min-width: 0;
	}
	.crumbs ol {
		display: flex;
		align-items: center;
		list-style: none;
		margin: 0;
		padding: 0;
		color: var(--muted);
		white-space: nowrap;
	}
	.crumbs li {
		display: flex;
		min-width: 0;
		flex-shrink: 0;
	}
	.crumbs li:last-child {
		flex-shrink: 1;
	}
	.crumbs li::before {
		content: '›';
		padding: 0 var(--space-2);
	}
	.crumbs a,
	.crumbs span {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.crumbs [aria-current] {
		color: var(--ink);
	}
	.ellipsis {
		display: none;
		flex-shrink: 0; /* never clipped: only the current page's name may be cut */
	}
	/* Phones: brand › … › current page, or brand › parent › current page with 2 levels. */
	@media (max-width: 47.99rem) {
		.crumbs li:not(:last-child):not(:nth-last-child(2):first-child):not(.ellipsis) {
			display: none;
		}
		.ellipsis {
			display: flex;
		}
		.ellipsis a {
			padding: 0 var(--space-1);
		}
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
	.admin:hover,
	.admin[aria-current='page'] {
		color: var(--accent);
	}
	.left {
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
	@media (min-width: 48rem) {
		.inline {
			display: block;
		}
		details {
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
