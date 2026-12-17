<script lang="ts">
	import type { Snippet } from 'svelte';

	// A labelled input with its hint and error. The input gets the error attributes.
	type InputAttrs = { 'aria-invalid'?: 'true'; 'aria-describedby'?: string };
	let {
		label,
		hint,
		error,
		after,
		children
	}: {
		label: string;
		hint?: string;
		error?: string;
		after?: Snippet; // below the error, e.g. a help link
		children: Snippet<[InputAttrs]>;
	} = $props();
	const id = $props.id();
	let attrs = $derived<InputAttrs>(
		error ? { 'aria-invalid': 'true', 'aria-describedby': `${id}-error` } : {}
	);
</script>

<label>
	<span>
		{label}{#if hint}&nbsp;<span class="hint">{hint}</span>{/if}
	</span>
	{@render children(attrs)}
	{#if error}<span id="{id}-error" class="error">{error}</span>{/if}
	{@render after?.()}
</label>
