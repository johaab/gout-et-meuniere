<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDate } from '#lib/labels.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Paramètres</h1>
		{#if !data.nickname}
			<p>
				Bienvenue ! Choisis un surnom : c'est lui qui apparaîtra sur le site, jamais ton e-mail.
			</p>
		{/if}
	</header>

	<section>
		<h2>Mon profil</h2>
		<form method="POST" class="stack" use:enhance>
			<label>
				Surnom
				<input
					name="nickname"
					value={form?.nickname ?? data.nickname ?? ''}
					required
					minlength="2"
					maxlength="30"
					autocomplete="nickname"
					aria-invalid={form?.error ? 'true' : undefined}
					aria-describedby={form?.error ? 'nickname-error' : undefined}
				/>
				{#if form?.error}
					<span id="nickname-error" class="error">{form.error}</span>
				{/if}
			</label>
			<button class="secondary">Enregistrer</button>
			{#if form?.saved}
				<p role="status">Enregistré.</p>
			{/if}
		</form>
	</section>

	{#if data.nickname}
		<section>
			<h2>Visites en préparation</h2>
			<p class="hint">
				Prépare une visite à l’avance ; ouvre-la le jour J pour que chacun puisse la critiquer.
			</p>
			<a class="button" href="/visits/new">+ Nouvelle visite</a>
			{#if data.drafts.length}
				<ul class="cards">
					{#each data.drafts as d (d.id)}
						<li>
							<a class="card" href="/visits/{d.id}">
								<strong>{d.restaurant}</strong>
								<span class="hint">{formatDate(d.date)}</span>
								<span class="badge">Brouillon</span>
							</a>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="hint">Aucun brouillon.</p>
			{/if}
		</section>
	{/if}
</main>
