<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
</script>

<main class="centered-page">
	<h1>Goût&amp;Meunière</h1>
	<p class="tagline">Des amis et des filets de perche autour de Lausanne</p>
	<a class="button wide-only" href="/visits">Donner mon avis</a>
	<ActionBar><a class="button" href="/visits">Donner mon avis</a></ActionBar>
</main>

<style>
	h1 {
		font-size: var(--text-2xl);
	}
	.tagline {
		color: var(--muted);
		font-size: var(--text-lg);
	}
	.button {
		justify-self: center;
		margin-top: var(--space-4);
	}
</style>
