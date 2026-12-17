<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Field from '#lib/components/ui/Field.svelte';
	import PageHeader from '#lib/components/ui/PageHeader.svelte';
	import { enhance } from '$app/forms';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<main class="page narrow">
	<PageHeader title="Modifier le membre" />
	<form id="member-form" method="POST" class="stack" use:enhance>
		<Field label="Surnom" error={form?.error}>
			{#snippet children(a)}
				<input
					name="nickname"
					value={form?.nickname ?? data.nickname}
					required
					minlength="2"
					maxlength="30"
					{...a}
				/>
			{/snippet}
		</Field>
		<Button class="wide-only">Enregistrer</Button>
	</form>
	<ActionBar><Button form="member-form">Enregistrer</Button></ActionBar>
</main>
