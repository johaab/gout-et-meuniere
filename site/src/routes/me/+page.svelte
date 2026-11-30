<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main>
	<h1>Mon profil</h1>
	{#if !data.nickname}
		<p>Bienvenue ! Choisis un surnom : c'est lui qui apparaîtra sur le site, jamais ton e-mail.</p>
	{/if}

	<form method="POST" use:enhance>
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
		</label>
		{#if form?.error}
			<p id="nickname-error" class="error">{form.error}</p>
		{/if}
		<button>Enregistrer</button>
		{#if form?.saved}
			<p role="status">Enregistré.</p>
		{/if}
	</form>

	<p><a href="/">Accueil</a></p>
</main>

<style>
	main {
		max-width: 30rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}
	form {
		display: grid;
		gap: 0.75rem;
	}
	label {
		display: grid;
		gap: 0.25rem;
	}
	input {
		font: inherit;
		padding: 0.5rem;
	}
	button {
		font: inherit;
		padding: 0.6rem 1.2rem;
		border: 0;
		border-radius: 999px;
		background: #2b2b2b;
		color: #f5f1e8;
		justify-self: start;
	}
	.error {
		color: #b00020;
		margin: 0;
	}
</style>
