<script lang="ts">
	import { scoreWords } from '../labels.js';

	// Score from 1 to 5 as fish. Tapping the chosen fish again clears it.
	let {
		name,
		label,
		points = [],
		value,
		error,
		note
	}: {
		name: string;
		label: string;
		points?: readonly string[];
		value?: string;
		error?: string;
		note?: string;
	} = $props();
	const uid = $props.id();

	let chosen = $derived<string | undefined>(value);
	let word = $derived(chosen ? `${chosen} sur 5 · ${scoreWords[Number(chosen) - 1]}` : '');

	// Delete or Backspace clears the score from the keyboard.
	function clearByKey(event: KeyboardEvent) {
		const input = event.currentTarget as HTMLInputElement;
		if ((event.key !== 'Delete' && event.key !== 'Backspace') || !chosen || input.disabled) return;
		event.preventDefault();
		chosen = undefined;
		for (const radio of input.form?.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`) ??
			[])
			radio.checked = false;
		input.form?.dispatchEvent(new Event('change', { bubbles: true }));
	}

	function clearIfChosen(event: MouseEvent, n: number) {
		const input = (event.currentTarget as HTMLElement).querySelector('input');
		if (!input || input.disabled || chosen !== String(n)) return;
		event.preventDefault();
		chosen = undefined;
		input.checked = false;
		input.form?.dispatchEvent(new Event('change', { bubbles: true }));
	}
</script>

<fieldset
	class="group"
	data-invalid={error ? '' : undefined}
	aria-describedby={error ? `${uid}-error` : undefined}
>
	<legend>
		{label}{#if note}&nbsp;<span class="note">{note}</span>{/if}
	</legend>
	{#if points.length}
		<ul class="points hint">
			{#each points as point (point)}<li>{point}</li>{/each}
		</ul>
	{/if}
	<div class="row">
		<div class="fishes">
			{#each [1, 2, 3, 4, 5] as n (n)}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<label title="{n} sur 5 · {scoreWords[n - 1]}" onclick={(e) => clearIfChosen(e, n)}>
					<input
						type="radio"
						{name}
						value={String(n)}
						bind:group={chosen}
						required
						onkeydown={clearByKey}
					/>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path
							d="M2 12c2.5-3.6 6-5.2 10-5.2 3.4 0 5.9 1.8 7.4 3.5L22 8.2v7.6l-2.6-2.1C17.9 15.4 15.4 17.2 12 17.2c-4 0-7.5-1.6-10-5.2z"
						/>
						<circle cx="7" cy="11.2" r="1.1" class="eye" />
					</svg>
					<span class="sr-only">{n} sur 5, {scoreWords[n - 1]}</span>
				</label>
			{/each}
		</div>
		<!-- The score word beside the fish, or the error in its place. -->
		<p class="word" aria-live="polite">
			{#if word}{word}{:else if error}<span id="{uid}-error" class="error">{error}</span>{/if}
		</p>
	</div>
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
	.note {
		margin-left: var(--space-1); /* plus the space, read by screen readers */
		color: var(--muted);
		font-size: var(--text-sm);
		font-weight: 400;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--space-2);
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
		fill: var(--line-strong);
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
		fill: var(--line-strong);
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
	.word {
		color: var(--muted);
		font-size: var(--text-sm);
	}
</style>
