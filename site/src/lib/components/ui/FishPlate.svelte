<script lang="ts">
	// An engraved fish (static/race/fish), in avif with a webp fallback, at the size `sizes` asks.
	// `framed`: every fish fits the same 3:1 box, centred.
	let {
		name,
		ratio,
		sizes,
		alt = '',
		framed = false,
		class: cls
	}: {
		name: string;
		ratio: number;
		sizes: string;
		alt?: string;
		framed?: boolean;
		class?: string;
	} = $props();
	const set = (ext: string) =>
		[320, 640, 1280].map((w) => `/race/fish/${name}-${w}.${ext} ${w}w`).join(', ');
</script>

<picture class={[framed && 'framed', cls]}>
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

<style>
	.framed {
		display: block;
		width: 100%;
		aspect-ratio: 3;
	}
	.framed img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain; /* the whole fish, centred in the box */
	}
</style>
