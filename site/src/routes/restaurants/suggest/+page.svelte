<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Turnstile from '#lib/components/Turnstile.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let values = $derived<Record<string, string>>(form?.values ?? {});
	let errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Suggérer un restaurant</h1>
		<p class="hint">
			Tu connais un restaurant qui sert des filets de perche à midi autour de Lausanne&nbsp;?
			Dis-le-nous, nous irons peut-être le visiter.
		</p>
	</header>

	{#if form?.sent}
		<p class="card" role="status">Merci&nbsp;! Ta suggestion a bien été envoyée.</p>
		<a class="button secondary" href="/restaurants">Retour aux restaurants</a>
	{:else}
		{#if form?.error}<p class="alert" role="alert">{form.error}</p>{/if}
		<!-- Full page submit: the bot check widget starts fresh on every attempt. -->
		<form id="suggest-form" method="POST" class="stack">
			<label>
				Nom du restaurant
				<input
					name="name"
					value={values.name ?? ''}
					minlength="2"
					maxlength="100"
					required
					aria-invalid={errors.name ? 'true' : undefined}
				/>
				{#if errors.name}<span class="error">{errors.name}</span>{/if}
			</label>
			<label>
				Adresse
				<input
					name="address"
					value={values.address ?? ''}
					maxlength="200"
					required
					placeholder="Rue du Simplon 7, 1006 Lausanne"
					aria-invalid={errors.address ? 'true' : undefined}
				/>
				{#if errors.address}<span class="error">{errors.address}</span>{/if}
			</label>
			<label>
				Site web
				<input
					name="website"
					inputmode="url"
					value={values.website ?? ''}
					placeholder="www.exemple.ch"
					aria-invalid={errors.website ? 'true' : undefined}
				/>
				{#if errors.website}<span class="error">{errors.website}</span>{/if}
			</label>
			<label>
				Un mot&nbsp;? (optionnel)
				<textarea name="message" maxlength="500" rows="3">{values.message ?? ''}</textarea>
			</label>
			<!-- Trap for bots: hidden from people and screen readers. -->
			<input class="trap" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" />
			<Turnstile sitekey={data.sitekey} />
			<button class="wide-only">Envoyer la suggestion</button>
		</form>
		<ActionBar><button form="suggest-form">Envoyer la suggestion</button></ActionBar>
	{/if}
</main>

<style>
	.trap {
		position: absolute;
		left: -10000px;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
</style>
