<script lang="ts">
	import type { SubmitFunction } from '$app/forms';
	import { goto } from '$app/navigation';
	import RatingPage from '#lib/components/RatingPage.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let thanks: HTMLDialogElement;

	// Keep the answers, and confirm in a dialog that can't be missed. OK leads home: guests
	// have no profile, the link stays their way back to edit.
	const submit: SubmitFunction =
		() =>
		async ({ result, update }) => {
			await update({ reset: false });
			if (result.type === 'success') thanks.showModal();
		};
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<RatingPage
	restaurant={data.visit.restaurant}
	date={data.visit.date}
	price={data.visit.price}
	guest={data.guest}
	blocked={data.visit.open ? undefined : 'Cette visite n’est pas ouverte aux avis.'}
	values={form && 'values' in form ? form.values : data.values}
	saved={data.values}
	errors={form && 'errors' in form ? form.errors : undefined}
	destinyAnswers={data.destinyAnswers}
	friesApply={data.visit.friesApply}
	{submit}
>
	{#snippet notice()}
		{#if form && 'error' in form}
			<p class="alert" role="alert">{form.error}</p>
		{:else if form && 'saved' in form}
			<p class="card" role="status">
				Merci {data.guest}&nbsp;! Ton avis est enregistré. Tu peux le modifier avec ce même lien
				jusqu’à la fermeture de la visite.
			</p>
		{/if}
	{/snippet}
</RatingPage>

<dialog bind:this={thanks} aria-labelledby="thanks-title" onclose={() => goto('/')}>
	<p id="thanks-title"><strong>Merci {data.guest}&nbsp;! Ton avis est bien envoyé.</strong></p>
	<p class="hint">Tu peux le modifier avec ce même lien jusqu’à la fermeture de la visite.</p>
	<form method="dialog" class="actions">
		<button>OK</button>
	</form>
</dialog>

<style>
	form {
		margin-top: var(--space-3);
	}
</style>
