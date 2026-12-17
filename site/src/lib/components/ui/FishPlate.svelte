<script lang="ts">
	// An engraved fish (static/race/fish), in avif with a webp fallback, at the size `sizes` asks.
	let {
		name,
		ratio,
		sizes,
		alt = '',
		class: cls
	}: { name: string; ratio: number; sizes: string; alt?: string; class?: string } = $props();
	const set = (ext: string) =>
		[320, 640, 1280].map((w) => `/race/fish/${name}-${w}.${ext} ${w}w`).join(', ');
</script>

<picture class={cls}>
	<source type="image/avif" srcset={set('avif')} {sizes} />
	<img
		src="/race/fish/{name}-640.webp"
		srcset={set('webp')}
		{sizes}
		width="640"
		height={Math.round(640 / ratio)}
		{alt}
	/>
</picture>
