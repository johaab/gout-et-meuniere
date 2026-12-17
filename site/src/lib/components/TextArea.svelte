<script lang="ts">
	let {
		name,
		label,
		value = '',
		maxlength,
		placeholder,
		hint,
		error
	}: {
		name: string;
		label: string;
		value?: string;
		maxlength: number;
		placeholder?: string;
		hint?: string;
		error?: string;
	} = $props();

	let text = $derived(value); // writable: follows the prop, editable by the user
	let nearLimit = $derived(text.length > maxlength * 0.9);
	let counted = $derived(text.length > maxlength * 0.8); // the count shows only when it matters
</script>

<label>
	<span>
		{label}{#if hint}&nbsp;<span class="hint">{hint}</span>{/if}
	</span>
	<textarea
		{name}
		{maxlength}
		{placeholder}
		rows="3"
		bind:value={text}
		aria-invalid={error ? 'true' : undefined}></textarea>
	{#if error}<span class="error">{error}</span>{/if}
	{#if counted}<span class={['count', nearLimit && 'near']} aria-live="polite">
			{text.length} / {maxlength}
		</span>{/if}
</label>

<style>
	textarea {
		resize: vertical;
		min-height: 6rem;
		field-sizing: content; /* grows with the text where supported */
		max-height: 20rem;
		line-height: 1.5;
	}
	.count {
		justify-self: end;
		font-size: var(--text-sm);
		font-weight: 400;
		color: var(--muted);
	}
	.near {
		color: var(--danger);
	}
</style>
