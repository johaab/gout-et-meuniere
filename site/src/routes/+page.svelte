<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
</script>

{#snippet perch(cls: string)}
	<!-- The race's perch, cropped by its box: only its head or its tail shows. -->
	<div class={['peek', cls]} aria-hidden="true">
		<picture>
			<source
				type="image/avif"
				srcset="/race/fish/perch-320.avif 320w, /race/fish/perch-640.avif 640w, /race/fish/perch-1280.avif 1280w"
				sizes="24rem"
			/>
			<img
				src="/race/fish/perch-640.webp"
				srcset="/race/fish/perch-320.webp 320w, /race/fish/perch-640.webp 640w, /race/fish/perch-1280.webp 1280w"
				sizes="24rem"
				width="640"
				height="240"
				alt=""
			/>
		</picture>
	</div>
{/snippet}

<main class="centered-page home">
	<!-- A perch swims behind the title: its head comes in on the left, its tail leaves on the right. -->
	<div class="hero">
		{@render perch('head')}
		<div class="titles">
			<h1>Goût&amp;Meunière</h1>
			<p class="tagline">Des amis et des filets de perche autour de Lausanne</p>
		</div>
		{@render perch('tail')}
	</div>
	<a class="button wide-only" href="/visits">Donner mon avis</a>
	<ActionBar><a class="button" href="/visits">Donner mon avis</a></ActionBar>
</main>

<style>
	.home {
		grid-template-columns: minmax(0, 1fr);
		justify-content: stretch; /* a full-width column, so the hero can reach the edges */
	}
	h1 {
		font-size: var(--text-2xl);
	}
	.titles {
		display: grid;
		gap: var(--space-3);
		padding-inline: var(--space-3); /* the page's padding, which the hero cancels for the fish */
	}
	.tagline {
		margin: 0;
		color: var(--muted);
		font-size: var(--text-lg);
	}
	.button {
		justify-self: center;
		margin-top: var(--space-4);
	}

	/* Phones: the hero fills the screen's height, the title in the middle row, the head and the
	   tail each centred in the space above and below it, flush with the screen's edges. */
	@media (max-width: 47.99rem) {
		.home {
			place-content: stretch;
			grid-template-rows: 1fr; /* the hero's row takes the height, the action bar's spacer follows */
		}
		.hero {
			grid-template-rows: 1fr auto 1fr;
			align-items: center;
		}
	}
	.hero {
		--fish-h: min(8rem, 15dvh); /* smaller on short screens, so the page never scrolls */
		--fish-w: calc(var(--fish-h) * 2.667); /* the perch's width / height */
		display: grid;
		justify-self: stretch; /* the page centres its items, the hero spans the column */
		justify-items: center;
		gap: var(--space-4);
		margin-inline: calc(-1 * var(--space-3)); /* through the page's side padding */
	}
	.peek {
		position: relative;
		height: var(--fish-h);
		overflow: hidden;
		filter: grayscale(1);
	}
	.peek img {
		position: absolute;
		top: 0;
		width: var(--fish-w);
		height: var(--fish-h);
	}
	.head {
		justify-self: start;
		width: calc(var(--fish-w) * 0.38); /* from the gills to the nose */
	}
	.head img {
		right: 0;
	}
	.tail {
		justify-self: end;
		width: calc(var(--fish-w) * 0.24); /* the tail fin */
	}
	.tail img {
		left: 0;
	}

	/* Laptops: one row, the title between the head and the tail. */
	@media (min-width: 48rem) {
		.hero {
			--fish-h: 11rem;
			grid-template-columns: 1fr auto 1fr;
			align-items: center;
		}
	}
</style>
