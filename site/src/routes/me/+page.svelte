<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDate, statusLabels, wouldReturnLabels } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page">
	<header class="page-header">
		<h1>{data.nickname ? `Bonjour ${data.nickname}` : 'Bienvenue !'}</h1>
		{#if !data.nickname}
			<p>Choisis un surnom : c'est lui qui apparaîtra sur le site, jamais ton e-mail.</p>
		{/if}
	</header>

	<section class="narrow">
		<h2 id="nickname-title">Mon surnom</h2>
		<form method="POST" use:enhance>
			<div class="inline-field">
				<input
					name="nickname"
					aria-labelledby="nickname-title"
					value={form?.nickname ?? data.nickname ?? ''}
					required
					minlength="2"
					maxlength="30"
					autocomplete="nickname"
					aria-invalid={form?.error ? 'true' : undefined}
					aria-describedby={form?.error ? 'nickname-error' : undefined}
				/>
				<button>Enregistrer</button>
			</div>
			{#if form?.error}
				<p id="nickname-error" class="error">{form.error}</p>
			{:else if form?.saved}
				<p class="hint" role="status">Enregistré.</p>
			{/if}
		</form>
	</section>

	{#if data.nickname}
		<section>
			<h2>Mes critiques ({data.reviews.length})</h2>
			{#if data.reviews.length}
				<ul class="cards">
					{#each data.reviews as r (r.visitId)}
						<li>
							<a
								class="card"
								href={r.status === 'open' ? `/visits/${r.visitId}/review` : `/visits/${r.visitId}`}
							>
								<strong>{r.restaurant}</strong>
								<span class="hint">{formatDate(r.date)}</span>
								<span
									>Moyenne {r.average} sur 5 · Y retourner : {wouldReturnLabels[
										r.wouldReturn
									]}</span
								>
								{#if r.status === 'open'}<span class="badge accent">Modifiable</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="hint">Pas encore de critique.</p>
			{/if}
		</section>

		<section>
			<h2>Mes visites ({data.visits.length})</h2>
			<p class="hint">Les visites que tu as créées, brouillons compris.</p>
			{#if data.visits.length}
				<ul class="cards">
					{#each data.visits as v (v.id)}
						<li>
							<a class="card" href="/visits/{v.id}">
								<strong>{v.restaurant}</strong>
								<span class="hint">{formatDate(v.date)}</span>
								<span class={['badge', v.status === 'open' && 'accent']}>
									{statusLabels[v.status]}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="hint">Aucune visite créée.</p>
			{/if}
			{#if data.isAdmin}
				<a href="/visits/drafts">Tous les brouillons (admin)</a>
			{/if}
		</section>
	{/if}
</main>

<style>
	.narrow {
		max-width: 40rem;
	}
	/* Input and its button on one line. */
	.inline-field {
		display: flex;
		gap: var(--space-2);
	}
	.inline-field input {
		flex: 1;
		min-width: 0;
	}
	form > p {
		margin-top: var(--space-1);
	}
</style>
