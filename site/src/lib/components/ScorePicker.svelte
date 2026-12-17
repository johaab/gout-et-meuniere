<script lang="ts">
	import { scoreWords } from '../labels.js';

	// Score from 1 to 5 as fish: picking the 4th lights up fish 1 to 4. Tapping the chosen fish
	// again clears the score. The word after the fish says what the score means.
	let {
		name,
		label,
		points = [],
		value,
		error,
		lead = false,
		note
	}: {
		name: string;
		label: string;
		points?: readonly string[];
		value?: string;
		error?: string;
		lead?: boolean; // the main criterion: bigger fish
		note?: string; // a short remark next to the title, e.g. « compte double »
	} = $props();
	const uid = $props.id();

	// The saved score, or the one sent back after an error, until a fish is tapped.
	let chosen = $derived<string | undefined>(value);
	let word = $derived(chosen ? `${chosen} sur 5 · ${scoreWords[Number(chosen) - 1]}` : '');

	function clearIfChosen(event: MouseEvent, n: number) {
		const input = (event.currentTarget as HTMLElement).querySelector('input');
		if (!input || input.disabled || chosen !== String(n)) return;
		event.preventDefault(); // otherwise the click would check it again
		chosen = undefined;
		input.checked = false;
		input.form?.dispatchEvent(new Event('change', { bubbles: true })); // the progress updates
	}
</script>

<fieldset
	class={['group', lead && 'lead']}
	data-invalid={error ? '' : undefined}
	aria-describedby={error ? `${uid}-error` : undefined}
>
	<legend>
		{label}{#if note}<span class="note">{note}</span>{/if}
	</legend>
	{#if points.length}
		<ul class="points hint">
			{#each points as point (point)}<li>{point}</li>{/each}
		</ul>
	{/if}
	<div class="row">
		<div class="fishes">
			{#each [1, 2, 3, 4, 5] as n (n)}
				<!-- Keyboard users pick with the arrow keys: the click only adds « tap again to clear ». -->
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<label title="{n} sur 5 · {scoreWords[n - 1]}" onclick={(e) => clearIfChosen(e, n)}>
					<input type="radio" {name} value={String(n)} bind:group={chosen} required />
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
		<p class="word" aria-live="polite">{word}</p>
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
	.note {
		margin-left: var(--space-2);
		color: var(--muted);
		font-size: var(--text-sm);
		font-weight: 400;
	}
	.row {
		display: grid;
		gap: var(--space-1);
	}
	/* The five fish share the row: big targets, nothing packed in a corner. */
	.fishes {
		display: flex;
		max-width: 20rem;
	}
	label {
		flex: 1;
		display: grid;
		place-items: center;
		min-width: var(--tap);
		height: var(--tap);
		cursor: pointer;
		border-radius: var(--radius);
	}
	input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	/* Idle fish: an ink outline, visible on a sunny terrace (5:1 on the page). */
	svg {
		width: 2.25rem;
		height: 2.25rem;
		fill: transparent;
		stroke: var(--muted);
		stroke-width: 1.25;
		stroke-linejoin: round;
		transition:
			fill 0.15s,
			stroke 0.15s;
	}
	.eye {
		fill: var(--muted);
		stroke: none;
	}
	.lead svg {
		width: 2.75rem;
		height: 2.75rem;
	}
	.lead label {
		height: 3.25rem;
	}
	.lead .fishes {
		max-width: 24rem;
	}
	/* Selected fish and the ones before it are teal. */
	label:has(input:checked) svg,
	label:has(~ label input:checked) svg {
		fill: var(--accent);
		stroke: var(--accent);
	}
	label:has(input:checked) .eye,
	label:has(~ label input:checked) .eye {
		fill: var(--surface);
	}
	/* Hover previews the score, overriding the selection (not when read only). */
	@media (hover: hover) {
		.fishes:not(:has(:disabled)):hover label svg {
			fill: transparent;
			stroke: var(--muted);
		}
		.fishes:not(:has(:disabled)):hover label .eye {
			fill: var(--muted);
		}
		.fishes:not(:has(:disabled)):hover label:hover svg,
		.fishes:not(:has(:disabled)):hover label:has(~ label:hover) svg {
			fill: var(--accent);
			stroke: var(--accent);
		}
		.fishes:not(:has(:disabled)):hover label:hover .eye,
		.fishes:not(:has(:disabled)):hover label:has(~ label:hover) .eye {
			fill: var(--surface);
		}
	}
	label:has(:disabled) {
		cursor: default;
	}
	label:has(input:focus-visible) {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.word {
		min-height: 1.5em; /* no jump when the first fish is picked */
		color: var(--muted);
		font-size: var(--text-sm);
	}
</style>
