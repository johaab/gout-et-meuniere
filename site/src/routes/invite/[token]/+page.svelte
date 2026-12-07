<script lang="ts">
	import type { SubmitFunction } from '$app/forms';
	import RatingPage from '#lib/components/RatingPage.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let thanks: HTMLDialogElement;

	// The guest stays here: keep their answers, confirm in a dialog that can't be missed, and
	// scroll up to the lasting thanks behind it.
	const submit: SubmitFunction =
		() =>
		async ({ result, update }) => {
			await update({ reset: false });
			if (result.type === 'success') {
				thanks.showModal();
				scrollTo({ top: 0 });
			}
		};
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<RatingPage
	restaurant={data.visit.restaurant}
	date={data.visit.date}
	guest={data.guest}
	blocked={data.visit.open ? undefined : 'Cette visite n’est pas ouverte aux avis.'}
	values={form && 'values' in form ? form.values : data.values}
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

<dialog bind:this={thanks} aria-labelledby="thanks-title">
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
