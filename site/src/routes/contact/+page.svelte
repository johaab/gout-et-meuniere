<script lang="ts">
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
</script>

<main class="page">
	<PageHeader title="Contact">
		<p>
			Une question, une remarque ou une demande&nbsp;? Écris-nous à
			<a class="email" href="mailto:contact@goutetmeuniere.ch">contact@goutetmeuniere.ch</a>.
		</p>
	</PageHeader>

	<div class="columns">
		<section>
			<h2>À prendre avec des pincettes</h2>
			<p>
				Goût&amp;Meunière est un projet d’amis amateurs de filets de perche. Nos avis sont
				subjectifs, portent sur une seule visite à la date indiquée et ne sont pas à prendre trop au
				sérieux.
			</p>
			<p>
				Tu tiens un restaurant cité ici et tu souhaiterais le retirer&nbsp;? Écris-nous et nous
				retirerons la fiche du restaurant ou les avis concernés.
			</p>
		</section>

		<section>
			<h2>En toute indépendance</h2>
			<p>
				Nous payons nos repas et ne sommes sponsorisés par aucun restaurant. Goût&amp;Meunière n’est
				pas affilié à Gault&amp;Millau.
			</p>
		</section>
	</div>
</main>

<style>
	/* Two short texts side by side on laptops, the same weight. */
	@media (min-width: 48rem) {
		.columns {
			grid-template-columns: 1fr 1fr;
		}
	}
	.email {
		color: var(--accent);
		font-weight: 600;
	}
</style>
