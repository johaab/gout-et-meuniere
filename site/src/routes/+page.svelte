<main class="home">
	<h1>Goût&amp;Meunière</h1>
	<p class="tagline">Filets de perche autour de Lausanne. Bientôt.</p>
	<nav class="actions">
		<a class="button" href="/visits">Ajouter une critique</a>
		<a class="button secondary" href="/visits">Visites</a>
		<a class="button secondary" href="/me">Mon profil</a>
	</nav>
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
	nav {
		justify-content: center;
		margin-top: var(--space-4);
	}
</style>
