<script lang="ts" module>
	// swim: the fish swims to its score on a 1 to 5 track.
	// stretch: the tail stays at 0 and the fish stretches to its score.
	export const raceModes = ['swim', 'stretch'] as const;
</script>

<script lang="ts">
	// The Perchomètre as a fish race: one lane per restaurant, the fish's nose at its score.
	// A styled ordered list, so it reads well without the drawing.
	type Racer = {
		id: number;
		name: string;
		rank: number;
		score: number;
		visits: number;
		ratings: number;
	};
	let {
		racers,
		mode = 'swim',
		links = false
	}: { racers: Racer[]; mode?: (typeof raceModes)[number]; links?: boolean } = $props();

	let ticks = $derived(mode === 'swim' ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]);
	// Where the nose ends, from 0 to 1 along the track.
	const reach = (score: number) => (mode === 'swim' ? (score - 1) / 4 : score / 5);

	const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
</script>

<div class={['scale', mode]} aria-hidden="true">
	{#each ticks as n (n)}<span>{n}</span>{/each}
</div>
<ol class={['race', mode]}>
	{#each racers as r, i (r.id)}
		<li style:--x={reach(r.score)} style:--i={i}>
			<div class="label">
				<span class="rank">{r.rank}</span>
				{#if links}<a href="/restaurants/{r.id}">{r.name}</a>{:else}<span>{r.name}</span>{/if}
				<strong class="score">{r.score}<span class="sr-only"> sur 5</span></strong>
			</div>
			<p class="hint">{plural(r.visits, 'visite')} · {r.ratings} avis</p>
			<div class="lane" aria-hidden="true">
				<picture class="fish">
					<source type="image/avif" srcset="/race/perch-160.avif 1x, /race/perch-320.avif 2x" />
					<img
						src="/race/perch-160.webp"
						srcset="/race/perch-160.webp 1x, /race/perch-320.webp 2x"
						width="160"
						height="60"
						alt=""
					/>
				</picture>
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
	/* Stretch: no start margin, the track runs from 0, graduations every 1 point. */
	.stretch {
		--fish: 0rem;
	}
	.stretch .lane {
		background: repeating-linear-gradient(
			to right,
			color-mix(in srgb, var(--accent) 25%, transparent) 0 1px,
			transparent 1px 20%
		);
	}
	.stretch .fish {
		left: 0;
		right: auto;
		width: calc(var(--x) * 100%);
		height: 2.5rem;
		animation-name: stretch;
		transform-origin: left center;
	}
	.stretch .fish img {
		height: 100%;
		object-fit: fill; /* the fun part: the perch gets longer */
	}
	@keyframes stretch {
		from {
			scale: 0 1;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.fish {
			animation: none;
		}
	}
	@media (min-width: 48rem) {
		.race:not(.stretch),
		.scale:not(.stretch) {
			--fish: 8rem;
		}
		.lane {
			height: 3.75rem;
		}
	}
</style>
