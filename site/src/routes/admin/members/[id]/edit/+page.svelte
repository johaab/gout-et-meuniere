<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Modifier le membre</h1>
	</header>
	<form method="POST" class="stack" use:enhance>
		<label>
			Surnom
			<input
				name="nickname"
				value={form?.nickname ?? data.nickname}
				required
				minlength="2"
				maxlength="30"
				aria-invalid={form?.error ? 'true' : undefined}
			/>
			{#if form?.error}<span class="error">{form.error}</span>{/if}
		</label>
		<button>Enregistrer</button>
	</form>
</main>
