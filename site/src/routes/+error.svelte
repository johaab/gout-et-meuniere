<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import { page } from '$app/state';
</script>

<main class="error-page">
	<p class="code">{page.status}</p>
	{#if page.status === 404}
		<p class="joke">
			Une mauvaise journée de pêche vaut mieux qu’une bonne journée de travail&nbsp;!
		</p>
	{:else}
		<p class="joke">{page.error?.message}</p>
	{/if}
	<a class="button wide-only" href="/">Retour à l’accueil</a>
	<ActionBar><a class="button" href="/">Retour à l’accueil</a></ActionBar>
</main>

<style>
	.error-page {
		min-height: calc(100dvh - 3.75rem); /* minus the header */
		box-sizing: border-box;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: var(--space-3);
		padding: var(--space-4) var(--space-3);
		text-align: center;
	}
	.code {
		font-size: var(--text-2xl);
		font-weight: 700;
		color: var(--accent);
	}
	.joke {
		max-width: 28rem;
		color: var(--muted);
		font-size: var(--text-lg);
	}
	.button {
		justify-self: center;
		margin-top: var(--space-4);
	}
</style>
