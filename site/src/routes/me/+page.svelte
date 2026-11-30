<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Mon profil</h1>
		{#if !data.nickname}
			<p>
				Bienvenue ! Choisis un surnom : c'est lui qui apparaîtra sur le site, jamais ton e-mail.
			</p>
		{/if}
	</header>

	<section>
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
			<button>Enregistrer</button>
			{#if form?.saved}
				<p role="status">Enregistré.</p>
			{/if}
		</form>
	</section>

	<section>
		<a class="button secondary" href="/visits/drafts">Mes brouillons</a>
	</section>
</main>
