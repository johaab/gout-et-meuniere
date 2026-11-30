<script lang="ts">
	import { page } from '$app/state';

	const links = [
		{ href: '/', label: 'Accueil' },
		{ href: '/visits', label: 'Visites' },
		{ href: '/visits/new', label: 'Nouvelle visite' },
		{ href: '/me', label: 'Mon profil' }
	];

	// <details> opens and closes without JavaScript; with JS we also close it on navigation.
	let open = $state(false);
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

<header>
	<a class="brand" href="/">Goût&amp;Meunière</a>
	<details bind:open>
		<summary aria-label="Menu">
			<span class="bars" aria-hidden="true"></span>
		</summary>
		<nav aria-label="Menu principal">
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
		</nav>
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
	}
	details {
		position: relative;
	}
	/* Burger icon: three bars drawn with one element and its shadows. */
	summary {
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
	nav {
		position: absolute;
		right: 0;
		top: calc(100% + var(--space-2));
		z-index: 10;
		min-width: 14rem;
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--radius);
		box-shadow: 0 4px 16px #0002;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: var(--space-2) 0;
	}
	nav a {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-3);
		text-decoration: none;
	}
	nav a[aria-current='page'] {
		color: var(--accent);
		font-weight: 600;
	}
</style>
