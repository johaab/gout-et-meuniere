<script lang="ts">
	import { enhance } from '$app/forms';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<header class="page-header">
		<h1>Modifier le membre</h1>
	</header>
	<form id="member-form" method="POST" class="stack" use:enhance>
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
		<button class="wide-only">Enregistrer</button>
	</form>
	<ActionBar><button form="member-form">Enregistrer</button></ActionBar>
</main>
