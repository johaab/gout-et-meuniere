<script lang="ts">
	// Vertical list of radios (one answer) or checkboxes (several). When "other" is picked,
	// a precision field appears.
	let {
		type,
		name,
		legend,
		hint,
		options,
		labels,
		selected,
		error,
		other
	}: {
		type: 'radio' | 'checkbox';
		name: string;
		legend: string;
		hint?: string;
		options: readonly string[];
		labels: Record<string, string>;
		selected: string | string[];
		error?: string;
		other?: { name: string; value: string; error?: string };
	} = $props();

	// Writable deriveds: follow the props, change with the user's clicks.
	let one = $derived(typeof selected === 'string' ? selected : '');
	let many = $derived(Array.isArray(selected) ? selected : []);
	let otherPicked = $derived(type === 'radio' ? one === 'other' : many.includes('other'));
</script>

<fieldset class="group">
	<legend>{legend}</legend>
	{#if hint}<span class="hint">{hint}</span>{/if}
	<div class="choices">
		{#each options as option (option)}
			<label class="inline">
				{#if type === 'radio'}
					<input type="radio" {name} value={option} bind:group={one} />
				{:else}
					<input type="checkbox" {name} value={option} bind:group={many} />
				{/if}
				{labels[option]}
			</label>
		{/each}
	</div>
	{#if error}<span class="error">{error}</span>{/if}
	{#if other && otherPicked}
		<label class="other">
			Si vous avez répondu autres ci-dessus, veuillez préciser
			<input name={other.name} value={other.value} maxlength="100" required />
			{#if other.error}<span class="error">{other.error}</span>{/if}
		</label>
	{/if}
</fieldset>

<style>
	.choices {
		display: grid;
	}
	.other {
		margin-top: var(--space-2);
		font-weight: 400;
	}
</style>
