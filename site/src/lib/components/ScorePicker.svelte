<script lang="ts">
	// Score from 1 to 5 as fish: picking the 4th lights up fish 1 to 4.
	let {
		name,
		label,
		points = [],
		value,
		error
	}: {
		name: string;
		label: string;
		points?: readonly string[];
		value?: string;
		error?: string;
	} = $props();
	const uid = $props.id();
</script>

<fieldset
	class="group"
	data-invalid={error ? '' : undefined}
	aria-describedby={error ? `${uid}-error` : undefined}
>
	<legend>{label}</legend>
	{#if points.length}
		<ul class="points hint">
			{#each points as point (point)}<li>{point}</li>{/each}
		</ul>
	{/if}
	<div class="fishes">
		{#each [1, 2, 3, 4, 5] as n (n)}
			<label title="{n} sur 5">
				<input type="radio" {name} value={n} checked={value === String(n)} required />
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path
						d="M2 12c2.5-3.6 6-5.2 10-5.2 3.4 0 5.9 1.8 7.4 3.5L22 8.2v7.6l-2.6-2.1C17.9 15.4 15.4 17.2 12 17.2c-4 0-7.5-1.6-10-5.2z"
					/>
					<circle cx="7" cy="11.2" r="1.1" class="eye" />
				</svg>
				<span class="sr-only">{n} sur 5</span>
			</label>
		{/each}
	</div>
	{#if error}<span id="{uid}-error" class="error">{error}</span>{/if}
</fieldset>

<style>
	.points {
		display: flex;
		flex-wrap: wrap;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.points li + li::before {
		content: '·';
		padding: 0 var(--space-2);
	}
	.fishes {
		display: flex;
	}
	label {
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		cursor: pointer;
		border-radius: var(--radius);
	}
	input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	svg {
		width: 2rem;
		height: 2rem;
		fill: var(--line);
		transition: fill 0.15s;
	}
	.eye {
		fill: var(--surface);
	}
	/* Selected fish and the ones before it are teal. */
	label:has(input:checked) svg,
	label:has(~ label input:checked) svg {
		fill: var(--accent);
	}
	/* Hover previews the score, overriding the selection (not when read only). */
	.fishes:not(:has(:disabled)):hover label svg {
		fill: var(--line);
	}
	.fishes:not(:has(:disabled)):hover label:hover svg,
	.fishes:not(:has(:disabled)):hover label:has(~ label:hover) svg {
		fill: var(--accent);
	}
	label:has(:disabled) {
		cursor: default;
	}
	label:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
