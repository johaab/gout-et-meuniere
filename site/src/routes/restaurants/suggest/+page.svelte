<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Turnstile from '#lib/components/Turnstile.svelte';
	import Alert from '#lib/components/ui/Alert.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Card from '#lib/components/ui/Card.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let values = $derived<Record<string, string>>(form?.values ?? {});
	let errors = $derived<Record<string, string>>(form?.errors ?? {});
</script>

<main class="page narrow">
	<PageHeader title="Suggérer un restaurant">
		<p class="hint">
			Tu connais un restaurant qui sert des filets de perche à midi autour de Lausanne&nbsp;?
			Dis-le-nous, nous irons peut-être le visiter.
		</p>
	</PageHeader>

	{#if form?.sent}
		<Card as="p" role="status">Merci&nbsp;! Ta suggestion a bien été envoyée.</Card>
		<Button variant="secondary" href="/restaurants">Retour aux restaurants</Button>
	{:else}
		{#if form?.error}<Alert>{form.error}</Alert>{/if}
		<!-- Full page submit: the bot check widget starts fresh on every attempt. -->
		<form id="suggest-form" method="POST" class="stack">
			<Field label="Nom du restaurant" error={errors.name}>
				{#snippet children(a)}
					<input
						name="name"
						value={values.name ?? ''}
						minlength="2"
						maxlength="100"
						required
						{...a}
					/>
				{/snippet}
			</Field>
			<Field label="Adresse" error={errors.address}>
				{#snippet children(a)}
					<input
						name="address"
						value={values.address ?? ''}
						maxlength="200"
						required
						placeholder="Rue du Simplon 7, 1006 Lausanne"
						{...a}
					/>
				{/snippet}
			</Field>
			<Field label="Site web" error={errors.website}>
				{#snippet children(a)}
					<input
						name="website"
						inputmode="url"
						value={values.website ?? ''}
						placeholder="www.exemple.ch"
						{...a}
					/>
				{/snippet}
			</Field>
			<Field label="Un mot ? (optionnel)">
				<textarea name="message" maxlength="500" rows="3">{values.message ?? ''}</textarea>
			</Field>
			<!-- Trap for bots: hidden from people and screen readers. -->
			<input class="trap" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" />
			<Turnstile sitekey={data.sitekey} />
			<Button class="wide-only">Envoyer la suggestion</Button>
		</form>
		<ActionBar><Button form="suggest-form">Envoyer la suggestion</Button></ActionBar>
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
