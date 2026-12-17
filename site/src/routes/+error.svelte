<script lang="ts">
	import ActionBar from '#lib/components/ActionBar.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import { page } from '$app/state';
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<main class="centered-page">
	<p class="code">{page.status}</p>
	{#if page.status === 404}
		<p class="joke">
			Une mauvaise journée de pêche vaut mieux qu’une bonne journée de travail&nbsp;!
		</p>
	{:else}
		<p class="joke">{page.error?.message}</p>
	{/if}
	<Button class="wide-only" href="/">Retour à l’accueil</Button>
	<ActionBar><Button href="/">Retour à l’accueil</Button></ActionBar>
</main>

<style>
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
	main > :global(.button) {
		justify-self: center;
		margin-top: var(--space-4);
	}
</style>
