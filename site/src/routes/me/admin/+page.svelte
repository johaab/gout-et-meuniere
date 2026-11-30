<script lang="ts">
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<a class="back" href="/me">← Mon profil</a>
		<h1>Administration</h1>
	</header>

	<section>
		<h2>Tous les brouillons ({data.drafts.length})</h2>
		{#if data.drafts.length}
			<ul class="cards">
				{#each data.drafts as d (d.id)}
					<li>
						<a class="card" href="/visits/{d.id}">
							<strong>{d.restaurant}</strong>
							<span class="hint">{formatDate(d.date)}</span>
							<span class="hint">Créé par {d.creator}</span>
						</a>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">Aucun brouillon.</p>
		{/if}
	</section>

	<section>
		<h2>Critiques inscrits ({data.critics.length})</h2>
		<p class="hint">
			Pour ajouter ou retirer quelqu’un, modifie les secrets CRITIC_EMAILS et ADMIN_EMAILS sur
			GitHub.
		</p>
		<ul class="cards">
			{#each data.critics as c (c.id)}
				<li class="card">
					<strong>{c.nickname ?? 'Sans surnom'}</strong>
					<span class="hint">{c.email}</span>
					<span class="hint">{c.reviews} critique{c.reviews === 1 ? '' : 's'}</span>
				</li>
			{/each}
		</ul>
	</section>
</main>
