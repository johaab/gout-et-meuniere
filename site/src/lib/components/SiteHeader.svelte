<script lang="ts">
	import { page } from '$app/state';

	const links = [
		{ href: '/', label: 'Accueil' },
		{ href: '/visits', label: 'Visites' },
		{ href: '/me', label: 'Paramètres' }
	];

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
	<a class="brand" href="/">Goût&amp;Meunière</a>
	<!-- Wide screens: inline links. Narrow screens: burger + side drawer. -->
	<nav class="inline" aria-label="Menu principal">{@render linkList()}</nav>
	<details bind:open>
		<summary aria-label="Menu">
			<span class="bars" aria-hidden="true"></span>
		</summary>
		<button class="backdrop" aria-hidden="true" tabindex="-1" onclick={() => (open = false)}
		></button>
		<nav class="drawer" aria-label="Menu principal">{@render linkList()}</nav>
	</details>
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
	.brand {
		font-weight: 700;
		text-decoration: none;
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
		box-shadow: -4px 0 24px #0002;
		animation: slide-in 0.2s ease-out;
	}
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 10;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: #0004;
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
		text-decoration: none;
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
		text-decoration: none;
	}
	nav a[aria-current='page'] {
		color: var(--accent);
		font-weight: 600;
	}
</style>
