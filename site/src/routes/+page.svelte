<script lang="ts">
	import FishPlate from '#lib/components/ui/FishPlate.svelte';
	import { fishes } from '#lib/fish.js';
	import { formatScore } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const perch = fishes[0];
	const dayMonth = (d: string) =>
		new Date(`${d}T12:00:00`).toLocaleDateString('fr-CH', { day: 'numeric', month: 'long' });

	// The perch is shown in black and white, its colour plate on top behind a round mask:
	// the lens opens on the eye, then follows the pointer anywhere on the page and colours
	// the texts it passes over too (the site header excepted).
	let home = $state<HTMLElement>();
	let lens = $state<HTMLElement>();
	let pointer: { x: number; y: number } | undefined;
	function place() {
		if (!home || !lens || !pointer) return;
		const box = lens.getBoundingClientRect();
		lens.style.setProperty('--lens-x', `${pointer.x - box.left}px`);
		lens.style.setProperty('--lens-y', `${pointer.y - box.top}px`);
		home.style.setProperty('--lens-cx', `${pointer.x}px`);
		home.style.setProperty('--lens-cy', `${pointer.y}px`);
		home.classList.add('open');
	}
	function follow(e: PointerEvent) {
		pointer = { x: e.clientX, y: e.clientY };
		place();
	}
</script>

<svelte:window onpointermove={follow} onpointerdown={follow} onscroll={place} />

<main class="home" class:has-pending={data.pending} bind:this={home}>
	<header class="titles">
		<h1>Goût&amp;Meunière</h1>
		<p class="tagline">Des amis et des filets de perche autour de Lausanne</p>
		{#if data.pending}
			<a class="pending" href="/visits/{data.pending.id}/rating">
				<span class="label">Ton avis est attendu</span>
				<span class="value">{data.pending.name}</span>
			</a>
		{/if}
	</header>

	<div class="stage">
		<div
			class="fish"
			bind:this={lens}
			style:--eye-x="{perch.eyeX * 100}%"
			style:--eye-y="{perch.eyeY * 100}%"
			aria-hidden="true"
		>
			<FishPlate
				name="perch"
				ratio={perch.ratio}
				sizes="(min-width: 48rem) 64rem, 130vw"
				class="bw"
			/>
			<FishPlate
				name="perch"
				ratio={perch.ratio}
				sizes="(min-width: 48rem) 64rem, 130vw"
				class="colour"
			/>
		</div>
	</div>

	{#if data.leader || data.last}
		<ul class="proof">
			{#if data.leader}
				<li>
					<a href="/rankings">
						<span class="label">En tête du Perchomètre</span>
						<span class="value">{data.leader.name}</span>
						<span class="score">{formatScore(data.leader.score)} sur 5</span>
					</a>
				</li>
			{/if}
			{#if data.last}
				<li>
					<svelte:element
						this={data.loggedIn ? 'a' : 'div'}
						href={data.loggedIn ? '/visits' : undefined}
					>
						<span class="label">Dernière visite</span>
						<span class="value">{data.last.name}</span>
						<span class="score">{dayMonth(data.last.date)}</span>
					</svelte:element>
				</li>
			{/if}
		</ul>
	{/if}
</main>

<style>
	@property --lens-r {
		syntax: '<length>';
		inherits: true;
		initial-value: 0px;
	}
	@property --lens-x {
		syntax: '<length-percentage>';
		inherits: true;
		initial-value: 0px;
	}
	@property --lens-y {
		syntax: '<length-percentage>';
		inherits: true;
		initial-value: 0px;
	}
	@property --lens-cx {
		syntax: '<length>';
		inherits: true;
		initial-value: 0px;
	}
	@property --lens-cy {
		syntax: '<length>';
		inherits: true;
		initial-value: 0px;
	}
	@property --lens-tr {
		syntax: '<length>';
		inherits: true;
		initial-value: 0px;
	}

	.home {
		display: grid;
		grid-template-columns: minmax(0, 1fr); /* the fish may bleed, never widen the page */
		justify-items: center;
		gap: var(--space-4);
		padding: var(--space-5) var(--space-3);
		overflow-x: clip; /* the fish bleeds past the screen on phones */
		text-align: center;
		--lens-tr: 0px; /* the texts' lens, closed until the pointer moves */
		transition:
			--lens-cx 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			--lens-cy 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			--lens-tr 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.home:global(.open) {
		--lens-tr: clamp(5rem, 14vw, 10rem);
	}
	.titles {
		display: grid;
		gap: var(--space-2);
	}
	h1 {
		font-size: var(--text-2xl);
		letter-spacing: -0.035em;
	}
	.tagline {
		color: var(--muted);
		font-size: var(--text-lg);
	}

	/* The two plates stacked: black and white below, colour above inside the lens. */
	.fish {
		--lens-r: 0px;
		--lens-x: var(--eye-x);
		--lens-y: var(--eye-y);
		display: grid;
		width: min(64rem, 100%);
		transition:
			--lens-x 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			--lens-y 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
			--lens-r 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
		animation: open-eye 1.2s 0.4s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.home:global(.open) .fish {
		--lens-r: clamp(5rem, 14vw, 10rem);
		animation: none;
	}
	@keyframes open-eye {
		from {
			--lens-r: 0px;
		}
		to {
			--lens-r: clamp(3rem, 7vw, 5rem);
		}
	}
	.fish > :global(picture) {
		grid-area: 1 / 1;
	}
	.fish :global(img) {
		display: block;
		width: 100%;
		height: auto;
		user-select: none;
		-webkit-user-drag: none;
	}
	.fish :global(.bw) {
		filter: grayscale(1) contrast(1.1);
	}
	.fish :global(.colour) {
		mask: radial-gradient(
			circle var(--lens-r) at var(--lens-x) var(--lens-y),
			#000 calc(100% - 1.5rem),
			transparent
		);
	}

	.proof {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-2) var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.proof :is(a, div) {
		display: grid;
		gap: 0.125rem; /* label, name and detail read as one block */
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-lg);
		transition: background-color 0.15s;
	}
	.proof a:hover {
		background: var(--panel);
		color: inherit;
	}
	.label {
		color: var(--muted);
		font-size: var(--text-sm);
	}
	.value {
		font-weight: 600;
	}
	/* Touch screens, no hover: each link is a tile with its name in link colour. */
	@media (hover: none) {
		.proof a {
			background: var(--panel);
			min-width: 16rem;
		}
		.value {
			color: var(--accent);
		}
	}
	.score {
		color: var(--muted);
	}
	/* A member's awaited avis: the one action the home offers. */
	.titles .pending {
		display: grid;
		gap: 0.125rem;
		justify-self: center;
		margin-top: var(--space-3);
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius-lg);
		background: var(--accent-soft);
		color: var(--ink);
	}
	.titles .pending:hover {
		background: color-mix(in srgb, var(--accent) 20%, #fff);
		color: var(--ink);
	}
	.pending .value {
		color: var(--accent-strong);
	}

	.stage {
		display: grid;
		justify-items: center;
		width: 100%;
	}
	/* Laptops: the fish shrinks on short screens so the page never scrolls
	   (24.5rem: header, titles, links and spacing). */
	@media (min-width: 48rem) {
		.fish {
			width: min(64rem, 100%, (100dvh - 24.5rem - var(--extra, 0rem)) * 2.667);
		}
		.has-pending {
			--extra: 5.5rem;
		}
	}

	/* Phones: the perch stands upright, its head poking up from the bottom of the first screen.
	   Scrolling brings it up and colours it from head to tail (a scroll-driven animation). */
	@property --fill {
		syntax: '<percentage>';
		inherits: true;
		initial-value: 0%;
	}
	@media (max-width: 47.99rem) {
		.home {
			--fish-len: min(130vw, 34rem);
			padding-top: var(--space-4);
		}
		.titles {
			/* the screen below the header, minus the head that shows */
			min-height: calc(100svh - 3.8rem - var(--space-4) * 2 - 6rem);
			align-content: center;
		}
		.stage {
			position: relative;
			height: var(--fish-len);
		}
		.fish {
			position: absolute;
			top: 50%;
			left: 50%;
			width: var(--fish-len);
			transform: translate(-50%, -50%) rotate(-90deg); /* head up */
		}
		.fish :global(.colour) {
			/* from the head (right edge before turning) towards the tail */
			mask: linear-gradient(to left, #000 calc(var(--fill) - 15%), transparent var(--fill));
		}
		@supports (animation-timeline: view()) {
			.stage {
				animation: fill linear both;
				animation-timeline: view();
				animation-range: entry 10% cover 60%;
			}
		}
		@supports not (animation-timeline: view()) {
			.stage {
				--fill: 115%;
			}
		}
	}
	@keyframes fill {
		from {
			--fill: 0%;
		}
		to {
			--fill: 115%;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fish {
			transition: none;
			animation: none;
			--lens-r: clamp(3rem, 7vw, 5rem);
		}
	}
	/* Texts in the perch's colours inside the lens. The gradient is fixed to the screen,
	   so every text shares one circle. iOS ignores fixed backgrounds: pointer screens only. */
	@media (hover: hover) {
		.home :is(h1, .tagline, .label, .value, .score):not(.pending *) {
			--base: var(--ink);
			background: radial-gradient(
					circle var(--lens-tr) at var(--lens-cx) var(--lens-cy),
					#c8642a,
					#c9a227 45%,
					#7d8a2e calc(100% - 1.5rem),
					var(--base)
				)
				fixed;
			-webkit-background-clip: text;
			background-clip: text;
			color: transparent;
		}
		.home :is(.tagline, .label, .score) {
			--base: var(--muted);
		}
	}
</style>
