<script lang="ts" module>
	// swim: the fish swims to its score on a 1 to 5 track.
	// bar: a bar from 0 to the score, a cut of the fish inside, its head at the end.
	// reveal: as bar, but the whole fish shows: lit inside the lane band, dimmed above and below.
	export const raceModes = ['swim', 'bar', 'reveal'] as const;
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
	};
	let {
		racers,
		mode = 'swim',
		links = false
	}: { racers: Racer[]; mode?: (typeof raceModes)[number]; links?: boolean } = $props();

	let ticks = $derived(mode === 'swim' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]);
	// Where the nose ends, from 0 to 1 along the track.
	const reach = (score: number) => (mode === 'swim' ? (score - 1) / 4 : score / 5);

	// Bars can be wide: bigger cut-outs, picked by the browser.
	const sizes = (fish: Fish, ext: string) =>
		[320, 640, 1280].map((w) => `/race/${fish.name}-${w}.${ext} ${w}w`).join(', ');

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
			src="/race/{fish.name}-640.webp"
			srcset={sizes(fish, 'webp')}
			sizes="(min-width: 64rem) 64rem, 100vw"
			width="640"
			height={Math.round(640 / fish.ratio)}
			alt=""
		/>
	</picture>
{/snippet}

<div class={['scale', mode, mode !== 'swim' && 'from-zero']} aria-hidden="true">
	{#each ticks as n (n)}<span>{n}</span>{/each}
</div>
<ol class={['race', mode, mode !== 'swim' && 'from-zero']}>
	{#each racers as r, i (r.id)}
		<li style:--x={reach(r.score)} style:--i={i} style:--eye="{r.fish.eyeY * 100}%">
			<div class="label">
				<span class="rank">{r.rank}</span>
				{#if links}<a href="/restaurants/{r.id}">{r.name}</a>{:else}<span>{r.name}</span>{/if}
				<strong class="score">{r.score}<span class="sr-only"> sur 5</span></strong>
			</div>
			<p class="hint">{plural(r.visits, 'visite')} · {r.ratings} avis</p>
			<div class="lane" aria-hidden="true">
				{#if mode === 'swim'}
					<picture class="fish">
						<source
							type="image/avif"
							srcset="/race/{r.fish.name}-160.avif 1x, /race/{r.fish.name}-320.avif 2x"
						/>
						<img
							src="/race/{r.fish.name}-160.webp"
							srcset="/race/{r.fish.name}-160.webp 1x, /race/{r.fish.name}-320.webp 2x"
							width="160"
							height={Math.round(160 / r.fish.ratio)}
							alt=""
						/>
					</picture>
				{:else}
					{#if mode === 'reveal'}
						<div class="fish">
							{@render wide('ghost', r.fish)}
							<div class="band">{@render wide('lit', r.fish)}</div>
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
		clip-path: inset(-100vh 0 -100vh 0); /* cut only at the 0 line, never above or below */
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
	@media (prefers-reduced-motion: reduce) {
		.fish,
		.fish img,
		.reveal img,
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
