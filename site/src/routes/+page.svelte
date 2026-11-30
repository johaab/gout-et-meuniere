<main>
	<h1>Goût&amp;Meunière</h1>
	<p>Filets de perche autour de Lausanne. Bientôt.</p>
	<nav>
		<a href="/visits">Visites</a>
		<a href="/visits">Ajouter une critique</a>
		<a href="/me">Mon profil</a>
	</nav>
</main>

<style>
	main {
		min-height: 100vh;
		display: grid;
		place-content: center;
		text-align: center;
		gap: 1rem;
	}
	h1 {
		font-size: clamp(2rem, 8vw, 4rem);
		margin: 0;
	}
	p {
		margin: 0;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 1rem;
	}
	nav a {
		padding: 0.6rem 1.2rem;
		border-radius: 999px;
		background: #2b2b2b;
		color: #f5f1e8;
		text-decoration: none;
	}
</style>
