<script lang="ts" module>
	// swim: the fish swims to its score on a 1 to 5 track.
	// bar: a bar from 0 to the score, a cut of the fish inside, its head at the end.
	// reveal: as bar, but the whole fish shows: lit inside the lane band, dimmed above and below.
	// destiny: reveal, plus an effect for the critics' verdict on the perches' destiny.
	export const raceModes = ['swim', 'bar', 'reveal', 'destiny'] as const;
</script>

<script lang="ts">
	import type { Fish } from '#lib/fish.js';

	// The Perchomètre as a fish race: one lane per restaurant, the fish's nose at its score.
	// A styled ordered list, so it reads well without the drawing.
	type Racer = {
		id: number;
		name: string;
		rank: number;
		score: number;
		visits: number;
		ratings: number;
		fish: Fish;
		destiny?: { position: number; label: string } | null;
	};
	let {
		racers,
		mode = 'swim',
		links = false
	}: { racers: Racer[]; mode?: (typeof raceModes)[number]; links?: boolean } = $props();

	let look = $derived(mode === 'destiny' ? 'reveal' : mode);
	let ticks = $derived(mode === 'swim' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]);
	// Where the nose ends, from 0 to 1 along the track.
	const reach = (score: number) => (mode === 'swim' ? (score - 1) / 4 : score / 5);

	// Bars can be wide: bigger cut-outs, picked by the browser.
	const sizes = (fish: Fish, ext: string) =>
		[320, 640, 1280].map((w) => `/race/fish/${fish.name}-${w}.${ext} ${w}w`).join(', ');

	const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
</script>

{#snippet wide(cls: string, fish: Fish)}
	<picture class={cls}>
		<source
			type="image/avif"
			srcset={sizes(fish, 'avif')}
			sizes="(min-width: 64rem) 64rem, 100vw"
		/>
		<img
			src="/race/fish/{fish.name}-640.webp"
			srcset={sizes(fish, 'webp')}
			sizes="(min-width: 64rem) 64rem, 100vw"
			width="640"
			height={Math.round(640 / fish.ratio)}
			alt=""
		/>
	</picture>
{/snippet}

<div class={['scale', look, mode !== 'swim' && 'from-zero']} aria-hidden="true">
	{#each ticks as n (n)}<span>{n}</span>{/each}
</div>
<ol class={['race', look, mode !== 'swim' && 'from-zero']}>
	{#each racers as r, i (r.id)}
		<li
			style:--x={reach(r.score)}
			style:--i={i}
			style:--eye="{r.fish.eyeY * 100}%"
			style:--eye-x="{r.fish.eyeX * 100}%"
			style:--head="{r.fish.headY * 100}%"
			style:--ratio={r.fish.ratio}
		>
			<div class="label">
				<span class="rank">{r.rank}</span>
				{#if links}<a href="/restaurants/{r.id}">{r.name}</a>{:else}<span>{r.name}</span>{/if}
				<strong class="score">{r.score}<span class="sr-only"> sur 5</span></strong>
				{#if mode === 'destiny' && r.destiny}
					<span class="sr-only">Destinée : {r.destiny.label}</span>
				{/if}
			</div>
			<p class="hint">{plural(r.visits, 'visite')} · {r.ratings} avis</p>
			<div class="lane" aria-hidden="true">
				{#if mode === 'swim'}
					<picture class="fish">
						<source
							type="image/avif"
							srcset="/race/fish/{r.fish.name}-160.avif 1x, /race/fish/{r.fish.name}-320.avif 2x"
						/>
						<img
							src="/race/fish/{r.fish.name}-160.webp"
							srcset="/race/fish/{r.fish.name}-160.webp 1x, /race/fish/{r.fish.name}-320.webp 2x"
							width="160"
							height={Math.round(160 / r.fish.ratio)}
							alt=""
						/>
					</picture>
				{:else}
					{#if look === 'reveal'}
						{@const d = mode === 'destiny' ? r.destiny?.position : undefined}
						<div class={['fish', d && `destiny-${d}`]} title={d ? r.destiny?.label : undefined}>
							<!-- the fish twice: dimmed, then lit inside the band. Decorations that should
							     follow the same dimming go in both, sized on the drawing. -->
							{#snippet body(cls: string)}
								<div class={cls}>
									{#if d === 4}
										<img class="parsley back" src="/race/other/parsley-128.webp" alt="" />
									{:else if d === 6}
										<span class="rays"></span>
									{/if}
									{@render wide('', r.fish)}
									{#if d === 4}
										<img class="parsley" src="/race/other/parsley-128.webp" alt="" />
									{:else if d === 6}
										<span class="halo"></span>
										{#if cls === 'ghost'}<span class="banner" aria-hidden="true"
												>Habemus Percham</span
											>{/if}
									{/if}
								</div>
							{/snippet}
							{@render body('ghost')}
							<div class="band">{@render body('lit')}</div>
							{#if d === 1}<span class={['fx ask', r.score > 4.2 && 'above']}>WTF?</span>
							{:else if d === 2}
								{#each [0, 1, 2] as k (k)}
									<img class="fx tear" style:--k={k} src="/race/other/tear-64.webp" alt="" />
								{/each}
							{/if}
						</div>
					{:else}
						{@render wide('fish', r.fish)}
					{/if}
				{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	/* The fish sits left of the start line at 1, its nose reaches the finish at 5. */
	.race,
	.scale {
		--fish: 6rem;
		--track: calc(100% - var(--fish));
	}
	.scale {
		display: flex;
		justify-content: space-between;
		margin-left: var(--fish);
		color: var(--muted);
		font-size: var(--text-sm);
		transform: translateX(-0.3em); /* digits centred on their graduation */
		width: calc(100% - var(--fish) + 0.6em);
	}
	.race {
		list-style: none;
		padding: 0;
		margin: var(--space-2) 0 0;
		display: grid;
	}
	li {
		padding: var(--space-3) 0 0;
		border-top: 1px solid var(--line);
	}
	.label {
		display: flex;
		align-items: baseline;
		gap: var(--space-2);
	}
	.label > :nth-child(2) {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}
	.rank {
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		min-width: 1.25em;
	}
	.score {
		font-variant-numeric: tabular-nums;
	}
	.hint {
		margin: 0 0 0 calc(1.25em + var(--space-2));
	}
	/* Water with faint graduations at 1, 2, 3, 4 and 5. */
	.lane {
		position: relative;
		height: 3rem;
		margin-left: var(--fish);
		background: repeating-linear-gradient(
			to right,
			color-mix(in srgb, var(--accent) 25%, transparent) 0 1px,
			transparent 1px 25%
		);
		border-right: 2px dashed color-mix(in srgb, var(--accent) 50%, transparent);
		border-bottom: 1px solid color-mix(in srgb, var(--accent) 15%, transparent);
	}
	/* Big fish overlap: the better ranked on top, the names and scores above all fish. */
	.fish {
		z-index: calc(100 - var(--i));
	}
	.label,
	.hint {
		position: relative;
		z-index: 200;
	}
	.fish {
		position: absolute;
		bottom: 0.25rem;
		right: calc((1 - var(--x)) * 100%);
		width: var(--fish);
		animation: swim 1.6s cubic-bezier(0.3, 0.7, 0.3, 1) both;
		animation-delay: calc(var(--i) * 120ms);
	}
	.fish img {
		display: block;
		width: 100%;
		height: auto;
	}
	/* From the start line to its place, with a little wiggle. */
	@keyframes swim {
		from {
			right: 100%;
			rotate: -4deg;
		}
		30% {
			rotate: 3deg;
		}
		60% {
			rotate: -2deg;
		}
		to {
			rotate: 0deg;
		}
	}
	/* Bar: no start margin, the track runs from 0, graduations every point. The fish keeps
	   its shape, zoomed to fill the bar: head at the end, eye on the middle line. */
	.from-zero {
		--fish: 0rem;
	}
	.from-zero .lane {
		background: repeating-linear-gradient(
			to right,
			color-mix(in srgb, var(--accent) 25%, transparent) 0 1px,
			transparent 1px 20%
		);
	}
	.bar .fish {
		left: 0;
		right: auto;
		width: calc(var(--x) * 100%);
		height: 2.5rem;
		overflow: hidden;
		animation: none;
	}
	/* The fish, already at its final size, slides out of the 0 line: head first, tail last. */
	.bar .fish img {
		height: 100%;
		object-fit: cover;
		object-position: 100% var(--eye);
		animation: emerge 1.6s cubic-bezier(0.3, 0.7, 0.3, 1) both;
		animation-delay: calc(var(--i) * 120ms);
	}
	@keyframes emerge {
		from {
			translate: -100% 0;
		}
	}
	/* The score shows once the fish has arrived. */
	.from-zero .score {
		animation: arrive 0.3s both;
		animation-delay: calc(var(--i) * 120ms + 1.6s);
	}
	@keyframes arrive {
		from {
			opacity: 0;
		}
	}
	/* Reveal: the fish keeps its whole shape, as wide as the bar, eye on the lane's middle.
	   The band of the lane shows it lit, what sticks out above and below stays dimmed. */
	.reveal .fish {
		left: 0;
		right: auto;
		width: calc(var(--x) * 100%);
		height: 2.5rem;
		animation: none;
		overflow: visible;
		clip-path: inset(-100vh -100vw -100vh 0); /* cut only at the 0 line */
	}
	.reveal .band {
		position: absolute;
		inset: 0;
		overflow: hidden;
		z-index: 1;
	}
	.reveal .ghost,
	.reveal .lit {
		position: absolute;
		left: 0;
		top: 50%;
		width: 100%;
		translate: 0 calc(var(--eye) * -1); /* the eye on the lane's middle line */
	}
	.reveal .ghost {
		isolation: isolate; /* its layers stay under the band */
	}
	.reveal .ghost picture {
		opacity: 0.3;
		filter: grayscale(0.4);
	}
	.reveal img {
		display: block;
		width: 100%;
		height: auto;
		animation: emerge 1.6s cubic-bezier(0.3, 0.7, 0.3, 1) both;
		animation-delay: calc(var(--i) * 120ms);
	}
	/* Destiny effects, once the fish has arrived. Each rule states the final look, the
	   animations only lead to it, so reduced motion keeps a still version. */
	.race > li {
		--arrive: calc(var(--i) * 120ms + 1.6s); /* per lane: --i is set on each li */
	}
	.fx {
		position: absolute;
		z-index: 2;
		line-height: 1;
		pointer-events: none;
		animation: fx-in 0.4s var(--arrive) both;
	}
	@keyframes fx-in {
		from {
			opacity: 0;
			scale: 0.4;
		}
	}
	/* 1. Leur sacrifice interroge: a grey ghost, belly up, puzzled in a comic book bubble. */
	.destiny-1 :is(.ghost, .lit) {
		filter: grayscale(1) opacity(0.55);
		transform-origin: center var(--eye); /* flips around the eye, which stays in the band */
		scale: 1 -1;
		animation:
			fade-out 1s var(--arrive) both,
			belly-up 0.8s var(--arrive) ease-in-out both;
	}
	@keyframes fade-out {
		from {
			filter: none;
		}
	}
	@keyframes belly-up {
		from {
			scale: 1;
		}
	}
	/* Right after the nose, the bubble's tail pointing back at the mouth. Above the head
	   when the fish is too close to the finish to leave room. */
	.ask {
		/* the tail tip (bottom left of the picture) on the mouth, just above the eye once flipped */
		left: calc(100% - 0.1rem);
		top: calc(var(--eye) - 6%);
		translate: 0 -96%;
		width: 3.75rem;
		aspect-ratio: 493 / 359;
		box-sizing: border-box;
		display: grid;
		place-items: center;
		padding: 0 0 0.55rem 0.45rem; /* the white box, without tail and shadow */
		background: center / contain no-repeat
			image-set(
				url('/race/other/bubble-160.avif') type('image/avif'),
				url('/race/other/bubble-160.webp') type('image/webp')
			);
		color: var(--ink);
		font-weight: 800;
		font-size: 0.7rem;
		filter: grayscale(1) opacity(0.55); /* as dimmed as the ghost fish */
	}
	.ask.above {
		left: auto;
		right: -2.5rem;
		top: auto;
		bottom: calc(100% - var(--eye) + 10%);
		translate: none;
	}
	@media (min-width: 40rem) {
		.ask {
			width: 5rem;
			padding: 0 0 0.75rem 0.6rem;
			font-size: var(--text-sm);
		}
	}
	/* 2. Elles méritaient probablement mieux: tail up, tears. */
	/* Only the drawings move: the lit band of the lane stays put. Turning around the eye
	   keeps it, and the tear, in the band. */
	.destiny-2 :is(.ghost, .lit) {
		transform-origin: var(--eye-x) var(--eye);
		rotate: 1.5deg;
		animation: droop 1.2s var(--arrive) both;
	}
	@keyframes droop {
		from {
			rotate: 0deg;
		}
	}
	.reveal .fish .tear {
		--h: calc(0.8rem - var(--k) * 0.2rem); /* 0.8, 0.6 and 0.4rem tall */
		left: var(--eye-x);
		top: calc(var(--eye) + 5%);
		margin-left: calc((var(--k) - 1) * 0.2rem - var(--h) * 0.31); /* centred under the eye */
		width: auto;
		height: var(--h);
		filter: grayscale(0.4) opacity(0.3); /* as dimmed as the ghost fish */
		/* big drops fall faster, and the different lengths drift the drops apart, then together */
		animation:
			fx-in 0.4s var(--arrive) both,
			fall calc(1.6s + var(--k) * 1.1s) calc(var(--arrive) + 0.4s + var(--k) * 0.9s) ease-in
				infinite backwards;
	}
	@keyframes fall {
		from {
			opacity: 0; /* each drop waits hidden for its turn */
		}
		10% {
			opacity: 1;
		}
		75% {
			translate: 0 3.5rem;
			opacity: 1;
		}
		100% {
			translate: 0 4.25rem;
			opacity: 0;
		}
	}
	/* 3. Une fin de carrière tout à fait honorable: a calm float. */
	.destiny-3 :is(.ghost, .lit) {
		animation: float 3s var(--arrive) ease-in-out infinite;
	}
	@keyframes float {
		50% {
			transform: translateY(-0.2rem);
		}
	}
	@keyframes bob {
		50% {
			translate: 0 -0.2rem;
		}
	}
	/* 4. Leur contribution à la gastronomie est indéniable: once the fish has arrived, a
	   parsley sprig falls on its head, behind the eye, like a flower over the ear. */
	.reveal .fish .parsley {
		--w: calc(29% / var(--ratio)); /* 29% of the fish's height, whatever its length */
		position: absolute;
		z-index: 2;
		left: calc(var(--eye-x) - var(--w) * 0.9);
		bottom: calc(100% - var(--head) - 2%); /* on the drawing: tucked into the head a little */
		width: var(--w);
		aspect-ratio: 2; /* stretched wider than the drawing */
		height: auto;
		animation: land 0.8s calc(var(--arrive) + 0.4s) cubic-bezier(0.3, 1.4, 0.6, 1) both;
	}
	/* The other half of the crown, on the far side of the head: behind the fish, a little
	   lower. */
	.reveal .fish .parsley.back {
		z-index: 0;
		left: calc(var(--eye-x) - var(--w) * 0.6); /* a little ahead of the front leaf */
		bottom: calc(100% - var(--head) - 5%);
	}
	.reveal :is(.ghost, .lit) picture {
		position: relative;
		z-index: 1;
	}
	@media (min-width: 48rem) {
		.reveal .fish .parsley {
			--w: calc(40% / var(--ratio));
		}
	}
	/* Outside the band, the front leaf a bit brighter than the fish, the back one a bit dimmer. */
	.reveal .ghost .parsley {
		opacity: 0.45;
		filter: grayscale(0.3);
	}
	.reveal .ghost .parsley.back {
		opacity: 0.2;
		filter: grayscale(0.5);
	}
	@keyframes land {
		from {
			opacity: 0;
			translate: 0.4rem -2.5rem;
			rotate: -30deg;
		}
	}
	/* 5. Leurs descendantes peuvent être fières de leurs héroïnes: a heroine turning to gold and
	   back, over and over, once it has arrived. */
	.destiny-5 :is(.ghost, .lit) {
		animation: gild 2.4s var(--arrive) ease-in-out infinite alternate;
	}
	@keyframes gild {
		from {
			filter: sepia(0) saturate(1) hue-rotate(0deg) brightness(1);
		}
		to {
			filter: sepia(0.55) saturate(1.5) hue-rotate(-6deg) brightness(1.04);
		}
	}
	/* 6. Habemus Percham: the perch is elected. Rays of glory turn behind the head, a halo floats
	   above it and a Latin banner unrolls on top. Sizes in % of the drawing: across, divided
	   by --ratio to follow the fish's height. */
	.reveal .fish :is(.rays, .halo, .banner) {
		position: absolute;
		left: var(--eye-x);
	}
	/* The rays shine above the lane's band only: the box clips, its ::before turns. */
	.reveal .fish .rays {
		z-index: 0;
		top: var(--eye);
		width: calc(140% / var(--ratio));
		aspect-ratio: 1;
		translate: -50% -50%;
		clip-path: inset(0 0 calc(50% + 1.25rem) 0); /* the eye is on the band's middle line */
		animation: fade-in 0.8s var(--arrive) both;
	}
	.reveal .fish .rays::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: repeating-conic-gradient(#fbe7a6 0 6deg, transparent 6deg 18deg);
		mask: radial-gradient(closest-side, #000 25%, transparent);
		opacity: 0.7;
		animation: spin 40s var(--arrive) linear infinite;
	}
	.reveal .lit .rays {
		display: none;
	}
	@keyframes spin {
		to {
			rotate: 1turn;
		}
	}
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}
	.reveal .fish .halo {
		z-index: 2;
		bottom: calc(100% - var(--head) + 6%);
		width: calc(30% / var(--ratio));
		aspect-ratio: 3;
		translate: -60% 0;
		border: 0.3rem solid #e8c35a; /* a % border width is not allowed */
		border-radius: 50%;
		box-shadow:
			0 0 0.4rem #f7e3a1,
			inset 0 0 0.3rem #f7e3a1;
		animation: fade-in 0.6s var(--arrive) both;
	}
	.reveal .ghost .halo {
		opacity: 0.85; /* a light, barely dimmed */
	}
	@media (max-width: 47.99rem) {
		.reveal .fish .halo {
			border-width: 0.2rem;
		}
	}
	.reveal .fish .banner {
		z-index: 3;
		bottom: calc(100% - var(--head) + 22%); /* above the halo */
		translate: -60% 0;
		padding: 0.15em 0.9em;
		background: #f7ecd0;
		border: 1px solid #c9a54a;
		color: #6b4e12;
		font-family: Georgia, 'Times New Roman', serif;
		font-size: 0.65rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		white-space: nowrap;
		clip-path: polygon(
			0 0,
			100% 0,
			calc(100% - 0.5em) 50%,
			100% 100%,
			0 100%,
			0.5em 50%
		); /* ribbon ends */
		animation: unroll 0.7s calc(var(--arrive) + 0.4s) ease-out both;
	}
	@keyframes unroll {
		from {
			clip-path: polygon(50% 0, 50% 0, 50% 50%, 50% 100%, 50% 100%, 50% 50%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fish,
		.fish picture,
		.fish img,
		.reveal img,
		.fx,
		.reveal .fish :is(.fx, .parsley, .rays, .rays::before, .halo, .banner),
		.reveal :is(.ghost, .lit),
		.score {
			animation: none;
		}
	}
	@media (min-width: 48rem) {
		.race:not(.from-zero),
		.scale:not(.from-zero) {
			--fish: 8rem;
		}
		.lane {
			height: 3.75rem;
		}
	}
</style>
