<script lang="ts">
	let { href }: { href: string } = $props();
</script>

<a class="back" {href} aria-label="Retour">
	<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
		<path
			d="M19 12H5M11 6l-6 6 6 6"
			fill="none"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
</a>

<style>
	.back {
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		margin-left: calc(-1 * var(--space-2)); /* icon edge aligns with the content */
		border-radius: var(--radius);
		color: var(--muted);
	}
	.back:hover {
		color: var(--accent);
	}
</style>
