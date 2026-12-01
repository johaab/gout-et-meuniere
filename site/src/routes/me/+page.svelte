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

	<div class="columns">
		<section>
			<h2 id="nickname-title">Mon surnom</h2>
			<!-- No button: saved on change (leaving the field) or Enter. -->
			<form
				method="POST"
				use:enhance={() =>
					({ update }) =>
						update({ reset: false })}
			>
				<input
					name="nickname"
					aria-labelledby="nickname-title"
					value={form?.nickname ?? data.nickname ?? ''}
					required
					minlength="2"
					maxlength="30"
					autocomplete="nickname"
					enterkeyhint="done"
					aria-invalid={form?.error ? 'true' : undefined}
					aria-describedby="nickname-status"
					onchange={(e) => e.currentTarget.form?.requestSubmit()}
				/>
				<p id="nickname-status" class={form?.error ? 'error' : 'hint'} role="status">
					{form?.error ?? (form?.saved ? 'Enregistré.' : 'Enregistré automatiquement.')}
				</p>
			</form>
		</section>

		{#if data.nickname}
			<div class="side">
				<section>
					<h2>Mes critiques ({data.reviews.length})</h2>
					{#if data.reviews.length}
						<ul class="cards">
							{#each data.reviews as r (r.visitId)}
								<li>
									<a
										class="card"
										href={r.status === 'open'
											? `/visits/${r.visitId}/review`
											: `/visits/${r.visitId}`}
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
					<h2>Mes visites et brouillons ({data.visits.length})</h2>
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
				</section>
			</div>
		{/if}
	</div>
</main>

<style>
	/* Nickname is short: give the lists the wider column. */
	@media (min-width: 48rem) {
		.columns {
			grid-template-columns: 2fr 3fr;
		}
	}
	.side {
		display: grid;
		gap: var(--space-5);
	}
	form {
		display: grid;
		gap: var(--space-1);
	}
</style>
