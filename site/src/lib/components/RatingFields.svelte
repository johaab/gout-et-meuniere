<script lang="ts">
	import Icon from './Icon.svelte';
	import ScorePicker from './ScorePicker.svelte';
	import TextArea from './TextArea.svelte';
	import { wouldReturnAnswers } from '#lib/enums.js';
	import { scoreLabels, wouldReturnLabels } from '#lib/labels.js';

	// The rating form's fields, editable (Mon avis) or read only (admin).
	let {
		values = {},
		errors = {},
		destinyAnswers,
		friesApply,
		readonly = false
	}: {
		values?: Record<string, string>;
		errors?: Record<string, string>;
		destinyAnswers: { id: number; label: string }[];
		friesApply: boolean;
		readonly?: boolean;
	} = $props();

	const uid = $props.id();
	// Like the destiny: the worst outcome first, the best last.
	const returnOrder = [...wouldReturnAnswers].reverse();

	// The fillet count, counted when the plate arrives: typed, or stepped with − and +, 1 to 30.
	let fillets = $derived<number | null>(values.filletCount ? Number(values.filletCount) : null);
	function step(by: number, button: HTMLButtonElement) {
		fillets = Math.min(30, Math.max(1, (fillets ?? (by > 0 ? 0 : 1)) + by));
		button.form?.dispatchEvent(new Event('change', { bubbles: true }));
	}
	let scores = $derived(
		(Object.keys(scoreLabels) as (keyof typeof scoreLabels)[]).filter(
			(k) => k !== 'fries' || friesApply
		)
	);
</script>

<!-- A disabled fieldset disables every control inside it. Three steps, the required ones
     first: the facts, the scores, the verdict, then the optional comment. -->
<fieldset class="fields" disabled={readonly}>
	<!-- Facts first: what can be counted, not a matter of taste. -->
	<section>
		<h2>Les indiscutables</h2>
		<label>
			<span class={errors.filletCount && 'invalid'}>Nombre de filets dans l’assiette</span>
			<!-- A stepper: no keypad to open at the table. -->
			<span class="stepper">
				{#if !readonly}<button
						type="button"
						class="icon-button"
						aria-label="Un filet de moins"
						onclick={(e) => step(-1, e.currentTarget)}
					>
						<Icon name="minus" />
					</button>{/if}
				<input
					name="filletCount"
					aria-invalid={errors.filletCount ? 'true' : undefined}
					aria-describedby={errors.filletCount ? `${uid}-fillets` : undefined}
					type="number"
					min="1"
					max="30"
					inputmode="numeric"
					required
					bind:value={fillets}
				/>
				{#if !readonly}<button
						type="button"
						class="icon-button"
						aria-label="Un filet de plus"
						onclick={(e) => step(1, e.currentTarget)}
					>
						<Icon name="plus" />
					</button>{/if}
			</span>
			{#if errors.filletCount}<span id="{uid}-fillets" class="error">
					{errors.filletCount}
				</span>{/if}
		</label>
	</section>

	<section>
		<h2>Les notes</h2>
		<div class="scores">
			{#each scores as key (key)}
				<ScorePicker
					name={key}
					label={scoreLabels[key].label}
					points={scoreLabels[key].points}
					value={values[key]}
					error={errors[key]}
					note={key === 'fish' ? 'compte double' : undefined}
				/>
			{/each}
		</div>
	</section>

	<!-- Both questions are ordered scales, worst outcome first: their answers stack on one thin
	     line, a ladder. -->
	<section>
		<h2>Le verdict</h2>
		<fieldset
			class="group"
			data-invalid={errors.wouldReturn ? '' : undefined}
			aria-describedby={errors.wouldReturn ? `${uid}-return` : undefined}
		>
			<legend>Est-ce que tu y retournerais pour des filets de perche&nbsp;?</legend>
			<div class="rungs">
				{#each returnOrder as a (a)}
					<label class="inline">
						<input
							type="radio"
							name="wouldReturn"
							value={a}
							checked={values.wouldReturn === a}
							required
						/>
						{wouldReturnLabels[a]}
					</label>
				{/each}
			</div>
			{#if errors.wouldReturn}<span id="{uid}-return" class="error">
					{errors.wouldReturn}
				</span>{/if}
		</fieldset>

		<fieldset
			class="group"
			data-invalid={errors.destinyId ? '' : undefined}
			aria-describedby={errors.destinyId ? `${uid}-destiny` : undefined}
		>
			<legend>
				À l’issue de cette dégustation, estimes-tu que ces perches ont accompli leur destinée&nbsp;?
			</legend>
			<div class="rungs">
				{#each destinyAnswers as answer (answer.id)}
					<label class="inline">
						<input
							type="radio"
							name="destinyId"
							value={answer.id}
							checked={values.destinyId === String(answer.id)}
							required
						/>
						{answer.label}
					</label>
				{/each}
			</div>
			{#if errors.destinyId}<span id="{uid}-destiny" class="error">{errors.destinyId}</span>{/if}
		</fieldset>
	</section>

	<section>
		<h2>Pour finir</h2>

		<TextArea
			name="comment"
			label="Commentaire"
			hint="facultatif"
			value={values.comment}
			maxlength={2000}
			error={errors.comment}
			placeholder={readonly ? '' : 'Cuisson, sauce, frites, ambiance… tout ce qui t’a marqué.'}
		/>
	</section>
</fieldset>

<style>
	.fields {
		border: 0;
		padding: 0;
		margin: 0;
		display: grid;
		gap: var(--space-5);
	}
	/* Scores side by side when the column is wide enough. */
	.scores {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4) var(--space-3);
	}
	section {
		gap: var(--space-4);
	}
	/* The verdict's answers, in order, hang on one thin rope from the first circle to the last,
	   behind the circles (their fill hides it), whatever the answers' heights. */
	.rungs {
		position: relative;
		display: grid;
		gap: var(--space-1); /* as between the options of any choice group */
	}
	.rungs::before {
		content: '';
		position: absolute;
		left: calc(0.75rem - 0.5px);
		top: calc(var(--tap) / 2);
		bottom: calc(var(--tap) / 2);
		border-left: 1px solid var(--line);
	}
	.rungs label {
		position: relative; /* above the rope */
		padding-block: var(--space-1); /* answers on two lines breathe like the others */
	}
	/* Like a choice group's question: red when the answer is missing. */
	.invalid {
		color: var(--danger);
	}
	.stepper {
		display: flex;
		align-items: center;
		gap: var(--space-1);
	}
	.stepper input {
		width: 5rem;
		text-align: center;
		appearance: textfield; /* the − and + buttons replace the browser's arrows */
	}
	.stepper input::-webkit-inner-spin-button,
	.stepper input::-webkit-outer-spin-button {
		appearance: none;
		margin: 0;
	}
</style>
