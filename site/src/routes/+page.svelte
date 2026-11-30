<main class="home">
	<h1>Goût&amp;Meunière</h1>
	<p class="tagline">Des amis et des filets de perche autour de Lausanne</p>
	<a class="button" href="/visits">Ajouter une critique</a>
</main>

<style>
	.home {
		min-height: calc(100dvh - 3.75rem); /* minus the header */
		box-sizing: border-box;
		display: grid;
		place-content: center;
		justify-items: center;
		text-align: center;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-3);
	}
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
